-- Prepaid billing: credit balance, free monthly pool, auto-refill, ledger

alter table public.profiles
  add column if not exists credit_balance numeric(12, 3) not null default 0,
  add column if not exists free_credits_remaining numeric(12, 3) not null default 0,
  add column if not exists free_credits_reset_at timestamptz,
  add column if not exists account_type text not null default 'free'
    check (account_type in ('free', 'paid')),
  add column if not exists auto_refill_enabled boolean not null default false,
  add column if not exists auto_refill_threshold numeric(12, 3) not null default 500,
  add column if not exists auto_refill_pack_id text not null default 'medium',
  add column if not exists stripe_default_payment_method_id text,
  add column if not exists billing_model text not null default 'prepaid';

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(12, 3) not null,
  balance_after numeric(12, 3) not null,
  type text not null check (type in (
    'purchase', 'auto_refill', 'usage', 'referral',
    'signup_grant', 'free_monthly_reset', 'admin_adjustment', 'migration'
  )),
  reference_id text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists credit_transactions_user_created_idx
  on public.credit_transactions (user_id, created_at desc);

create unique index if not exists credit_transactions_reference_idx
  on public.credit_transactions (reference_id)
  where reference_id is not null;

create table if not exists public.credit_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  pack_id text not null,
  amount_usd_cents integer not null,
  credits_granted numeric(12, 3) not null,
  status text not null default 'pending'
    check (status in ('pending', 'completed', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists credit_purchases_user_created_idx
  on public.credit_purchases (user_id, created_at desc);

alter table public.credit_transactions enable row level security;
alter table public.credit_purchases enable row level security;

create policy "Users read own credit transactions"
  on public.credit_transactions for select
  using (auth.uid() = user_id);

create policy "Users read own credit purchases"
  on public.credit_purchases for select
  using (auth.uid() = user_id);

-- Protect billing columns from user self-service updates
create or replace function public.protect_billing_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.credit_balance is distinct from old.credit_balance
      or new.free_credits_remaining is distinct from old.free_credits_remaining
      or new.account_type is distinct from old.account_type
      or new.auto_refill_enabled is distinct from old.auto_refill_enabled
      or new.auto_refill_threshold is distinct from old.auto_refill_threshold
      or new.auto_refill_pack_id is distinct from old.auto_refill_pack_id
      or new.stripe_customer_id is distinct from old.stripe_customer_id
      or new.stripe_default_payment_method_id is distinct from old.stripe_default_payment_method_id
      or new.billing_model is distinct from old.billing_model
      or new.subscription_tier is distinct from old.subscription_tier
      or new.included_credits is distinct from old.included_credits
      or new.credits_used_this_period is distinct from old.credits_used_this_period
    then
      raise exception 'billing columns are read-only';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_billing_columns on public.profiles;
create trigger protect_billing_columns
  before update on public.profiles
  for each row execute function public.protect_billing_columns();

-- Idempotent credit grant (webhooks, referrals, purchases)
create or replace function public.grant_credits(
  p_user_id uuid,
  p_amount numeric,
  p_type text,
  p_reference_id text default null,
  p_metadata jsonb default '{}'
)
returns numeric
language plpgsql
security definer set search_path = public
as $$
declare
  v_existing uuid;
  v_balance numeric;
begin
  if p_reference_id is not null then
    select id into v_existing
    from public.credit_transactions
    where reference_id = p_reference_id
    limit 1;
    if v_existing is not null then
      select credit_balance into v_balance from public.profiles where id = p_user_id;
      return coalesce(v_balance, 0);
    end if;
  end if;

  update public.profiles
  set
    credit_balance = credit_balance + p_amount,
    account_type = case when p_amount > 0 and p_type in ('purchase', 'auto_refill') then 'paid' else account_type end,
    updated_at = now()
  where id = p_user_id
  returning credit_balance into v_balance;

  insert into public.credit_transactions (user_id, amount, balance_after, type, reference_id, metadata)
  values (p_user_id, p_amount, v_balance, p_type, p_reference_id, p_metadata);

  return v_balance;
end;
$$;

-- Atomic debit with free-pool-first for free accounts
create or replace function public.deduct_credits(
  p_user_id uuid,
  p_credits numeric,
  p_operation text,
  p_api_key_id uuid default null,
  p_idempotency_key text default null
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
    where idempotency_key = p_idempotency_key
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

  insert into public.usage_events (user_id, api_key_id, operation, credits, idempotency_key)
  values (p_user_id, p_api_key_id, p_operation, p_credits, p_idempotency_key);

  v_balance_after := v_profile.credit_balance;
  insert into public.credit_transactions (user_id, amount, balance_after, type, reference_id, metadata)
  values (
    p_user_id,
    -p_credits,
    v_balance_after,
    'usage',
    p_idempotency_key,
    jsonb_build_object('operation', p_operation, 'free_debit', v_free_debit, 'paid_debit', v_paid_debit)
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

revoke all on function public.grant_credits from public;
revoke all on function public.deduct_credits from public;
grant execute on function public.grant_credits to service_role;
grant execute on function public.deduct_credits to service_role;

-- Backfill from legacy period-based model
update public.profiles
set
  free_credits_remaining = greatest(
    0,
    coalesce(included_credits, 0) - coalesce(credits_used_this_period, 0)
  ),
  credit_balance = case
    when subscription_tier != 'developer' and stripe_subscription_id is not null then
      greatest(0, coalesce(included_credits, 0) - coalesce(credits_used_this_period, 0))
    else 0
  end,
  account_type = case
    when subscription_tier != 'developer' and stripe_subscription_id is not null then 'paid'
    else 'free'
  end,
  free_credits_reset_at = coalesce(period_start, date_trunc('month', now()));

-- Trusted free users without credits get monthly grant
update public.profiles
set free_credits_remaining = 1000
where account_type = 'free'
  and trust_status = 'trusted'
  and free_credits_remaining = 0
  and credit_balance = 0;
