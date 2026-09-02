-- Scope idempotency keys per user (was globally unique — cross-user collision exploit).

alter table public.usage_events
  drop constraint if exists usage_events_idempotency_key_key;

alter table public.usage_events
  add column if not exists client_origin text;

alter table public.x402_events
  add column if not exists client_origin text;

alter table public.profiles
  add column if not exists signup_attribution text;

create unique index if not exists usage_events_user_idempotency_key_idx
  on public.usage_events (user_id, idempotency_key)
  where idempotency_key is not null;

drop function if exists public.deduct_credits(uuid, numeric, text, uuid, text);

create or replace function public.deduct_credits(
  p_user_id uuid,
  p_credits numeric,
  p_operation text,
  p_api_key_id uuid default null,
  p_idempotency_key text default null,
  p_client_origin text default null
)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_free_debit numeric := 0;
  v_paid_debit numeric := 0;
  v_balance_after numeric;
  v_existing uuid;
begin
  if p_idempotency_key is not null then
    select id into v_existing
    from public.usage_events
    where user_id = p_user_id
      and idempotency_key = p_idempotency_key
    limit 1;
    if v_existing is not null then
      select credit_balance, free_credits_remaining, account_type
      into v_profile.credit_balance, v_profile.free_credits_remaining, v_profile.account_type
      from public.profiles where id = p_user_id;
      return jsonb_build_object(
        'ok', true,
        'credit_balance', v_profile.credit_balance,
        'free_credits_remaining', v_profile.free_credits_remaining,
        'account_type', v_profile.account_type,
        'deduplicated', true
      );
    end if;
  end if;

  select * into v_profile
  from public.profiles
  where id = p_user_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'USER_NOT_FOUND');
  end if;

  if v_profile.trust_status = 'blocked' then
    return jsonb_build_object('ok', false, 'error', 'ACCOUNT_BLOCKED');
  end if;

  if v_profile.account_type = 'free' then
    if v_profile.free_credits_remaining >= p_credits then
      v_free_debit := p_credits;
    elsif v_profile.free_credits_remaining + v_profile.credit_balance >= p_credits then
      v_free_debit := v_profile.free_credits_remaining;
      v_paid_debit := p_credits - v_free_debit;
    else
      return jsonb_build_object('ok', false, 'error', 'QUOTA_EXCEEDED');
    end if;
  else
    if v_profile.credit_balance >= p_credits then
      v_paid_debit := p_credits;
    else
      return jsonb_build_object('ok', false, 'error', 'QUOTA_EXCEEDED');
    end if;
  end if;

  update public.profiles
  set
    free_credits_remaining = free_credits_remaining - v_free_debit,
    credit_balance = credit_balance - v_paid_debit,
    credits_used_this_period = credits_used_this_period + p_credits,
    last_active_at = now(),
    updated_at = now()
  where id = p_user_id
  returning credit_balance, free_credits_remaining, account_type
  into v_profile.credit_balance, v_profile.free_credits_remaining, v_profile.account_type;

  insert into public.usage_events (user_id, api_key_id, operation, credits, idempotency_key, client_origin)
  values (p_user_id, p_api_key_id, p_operation, p_credits, p_idempotency_key, p_client_origin);

  v_balance_after := v_profile.credit_balance;
  insert into public.credit_transactions (user_id, amount, balance_after, type, reference_id, metadata)
  values (
    p_user_id,
    -p_credits,
    v_balance_after,
    'usage',
    p_idempotency_key,
    jsonb_build_object('operation', p_operation, 'free_debit', v_free_debit, 'paid_debit', v_paid_debit, 'client_origin', p_client_origin)
  );

  return jsonb_build_object(
    'ok', true,
    'credit_balance', v_profile.credit_balance,
    'free_credits_remaining', v_profile.free_credits_remaining,
    'account_type', v_profile.account_type,
    'credits_used', p_credits
  );
end;
$$;

revoke all on function public.deduct_credits(uuid, numeric, text, uuid, text, text) from public;
grant execute on function public.deduct_credits(uuid, numeric, text, uuid, text, text) to service_role;
