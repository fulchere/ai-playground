-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20260901000002_growth_velocity_payg.sql (Supabase original kept for provenance).

create or replace function public.growth_velocity_candidates(p_limit int default 100)
returns table (
  user_id uuid,
  email text,
  this_week_calls bigint,
  last_week_calls bigint,
  wow_pct numeric,
  top_operation text,
  trigger_reason text
)
language sql
stable
security definer
set search_path = public
as $$
  with weeks as (
    select
      ue.user_id,
      count(*) filter (where ue.created_at >= date_trunc('week', now())) as this_week,
      count(*) filter (
        where ue.created_at >= date_trunc('week', now()) - interval '7 days'
          and ue.created_at < date_trunc('week', now())
      ) as last_week,
      count(*) filter (
        where ue.created_at >= date_trunc('week', now()) - interval '14 days'
          and ue.created_at < date_trunc('week', now()) - interval '7 days'
      ) as prior_week
    from usage_events ue
    group by ue.user_id
  ),
  top_ops as (
    select distinct on (ue.user_id)
      ue.user_id,
      ue.operation as top_operation
    from usage_events ue
    where ue.created_at >= date_trunc('week', now())
    group by ue.user_id, ue.operation
    order by ue.user_id, count(*) desc
  )
  select
    p.id,
    p.email,
    w.this_week,
    w.last_week,
    case
      when w.last_week > 0 then round((w.this_week::numeric / w.last_week - 1) * 100, 1)
      else null
    end,
    t.top_operation,
    case
      when w.this_week > w.last_week * 1.5 then 'instant_surge'
      when (w.this_week + w.last_week) / 2.0 > w.prior_week * 1.5 then 'sustained_surge'
      else null
    end
  from profiles p
  join weeks w on w.user_id = p.id
  left join top_ops t on t.user_id = p.id
  where coalesce(p.account_type, 'free') = 'free'
    and w.this_week >= 100
    and (
      w.this_week > w.last_week * 1.5
      or (w.this_week + w.last_week) / 2.0 > w.prior_week * 1.5
    )
    and not exists (
      select 1 from marketing_opt_out m where m.user_id = p.id
    )
    and not exists (
      select 1 from email_suppressions s where s.email = p.email
    )
    and not exists (
      select 1 from email_sends es
      where es.user_id = p.id
        and es.template in ('expansion-velocity', 'expansion-velocity-followup')
        and es.sent_at > now() - interval '14 days'
        and es.skip_reason is null
    )
  order by w.this_week desc
  limit p_limit;
$$;