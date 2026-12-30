-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20260902210000_growth_api_key_metrics_perf.sql (Supabase original kept for provenance).

create index if not exists api_keys_user_created_idx
  on public.api_keys (user_id, created_at);


create or replace function public.growth_api_keys_summary(p_days int)
returns table (
  keys_created bigint,
  keys_revoked bigint,
  active_keys bigint,
  never_used_keys bigint,
  dormant_keys_30d bigint,
  keys_used_in_window bigint,
  secret_keys bigint,
  publishable_keys bigint,
  users_with_keys bigint,
  distinct_active_callers bigint,
  avg_keys_per_user numeric,
  median_hours_signup_to_key numeric,
  median_hours_key_to_first_call numeric,
  median_hours_signup_to_first_call numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with window_keys as (
    select *
    from public.api_keys
    where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  ),
  window_revoked as (
    select *
    from public.api_keys
    where revoked_at is not null
      and (p_days = 0 or revoked_at >= now() - (p_days || ' days')::interval)
  ),
  active_keys_agg as (
    select *
    from public.api_keys
    where revoked_at is null
  ),
  usage_window as (
    select *
    from public.usage_events
    where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  ),
  signup_cohort as (
    select p.id, p.created_at as signup_at
    from public.profiles p
    where (p_days = 0 or p.created_at >= now() - (p_days || ' days')::interval)
  ),
  first_key as (
    select distinct on (k.user_id)
      k.user_id,
      k.created_at as first_key_at
    from public.api_keys k
    where k.user_id in (select id from signup_cohort)
    order by k.user_id, k.created_at asc
  ),
  first_call as (
    select
      ue.user_id,
      min(ue.created_at) as first_call_at
    from public.usage_events ue
    where ue.user_id in (select id from signup_cohort)
    group by ue.user_id
  ),
  cohort_timing as (
    select
      sc.id as user_id,
      extract(epoch from (fk.first_key_at - sc.signup_at)) / 3600.0 as hours_signup_to_key,
      extract(epoch from (fc.first_call_at - fk.first_key_at)) / 3600.0 as hours_key_to_first_call,
      extract(epoch from (fc.first_call_at - sc.signup_at)) / 3600.0 as hours_signup_to_first_call
    from signup_cohort sc
    left join first_key fk on fk.user_id = sc.id
    left join first_call fc on fc.user_id = sc.id
  )
  select
    (select count(*)::bigint from window_keys),
    (select count(*)::bigint from window_revoked),
    (select count(*)::bigint from active_keys_agg),
    (
      select count(*)::bigint
      from active_keys_agg
      where last_used_at is null
    ),
    (
      select count(*)::bigint
      from active_keys_agg
      where last_used_at is null
         or last_used_at < now() - interval '30 days'
    ),
    (
      select count(distinct api_key_id)::bigint
      from usage_window
      where api_key_id is not null
    ),
    (
      select count(*)::bigint
      from active_keys_agg
      where key_type = 'secret'
    ),
    (
      select count(*)::bigint
      from active_keys_agg
      where key_type = 'publishable'
    ),
    (select count(distinct user_id)::bigint from active_keys_agg),
    (select count(distinct user_id)::bigint from usage_window),
    (
      select case
        when count(distinct user_id) = 0 then 0::numeric
        else round(count(*)::numeric / count(distinct user_id), 2)
      end
      from active_keys_agg
    ),
    (
      select percentile_cont(0.5) within group (order by hours_signup_to_key)
      from cohort_timing
      where hours_signup_to_key is not null and hours_signup_to_key >= 0
    ),
    (
      select percentile_cont(0.5) within group (order by hours_key_to_first_call)
      from cohort_timing
      where hours_key_to_first_call is not null and hours_key_to_first_call >= 0
    ),
    (
      select percentile_cont(0.5) within group (order by hours_signup_to_first_call)
      from cohort_timing
      where hours_signup_to_first_call is not null and hours_signup_to_first_call >= 0
    );
$$;


create or replace function public.growth_api_keys_created_over_time(p_days int)
returns table (
  event_date date,
  keys_created bigint,
  keys_revoked bigint,
  keys_auto_created bigint,
  keys_manual_created bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with keyed as (
    select
      k.created_at,
      k.name,
      p.created_at as signup_at,
      row_number() over (partition by k.user_id order by k.created_at) as key_rank
    from public.api_keys k
    join public.profiles p on p.id = k.user_id
    where (p_days = 0 or k.created_at >= now() - (p_days || ' days')::interval)
  ),
  created as (
    select
      (date_trunc('day', created_at at time zone 'UTC'))::date as event_date,
      count(*)::bigint as keys_created,
      count(*) filter (
        where name = 'Default'
          and created_at <= signup_at + interval '5 minutes'
          and key_rank = 1
      )::bigint as keys_auto_created
    from keyed
    group by 1
  ),
  revoked as (
    select
      (date_trunc('day', k.revoked_at at time zone 'UTC'))::date as event_date,
      count(*)::bigint as keys_revoked
    from public.api_keys k
    where k.revoked_at is not null
      and (p_days = 0 or k.revoked_at >= now() - (p_days || ' days')::interval)
    group by 1
  ),
  dates as (
    select event_date from created
    union
    select event_date from revoked
  )
  select
    d.event_date,
    coalesce(c.keys_created, 0)::bigint,
    coalesce(r.keys_revoked, 0)::bigint,
    coalesce(c.keys_auto_created, 0)::bigint,
    coalesce(greatest(coalesce(c.keys_created, 0) - coalesce(c.keys_auto_created, 0), 0), 0)::bigint
  from dates d
  left join created c on c.event_date = d.event_date
  left join revoked r on r.event_date = d.event_date
  order by d.event_date;
$$;


create or replace function public.growth_activation_funnel(p_days int)
returns table (
  signups bigint,
  with_key bigint,
  with_first_call bigint,
  blocked_no_key bigint,
  signup_to_key_pct numeric,
  key_to_call_pct numeric,
  signup_to_call_pct numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with cohort as (
    select p.id, p.trust_status
    from public.profiles p
    where (p_days = 0 or p.created_at >= now() - (p_days || ' days')::interval)
  ),
  with_key as (
    select distinct k.user_id
    from public.api_keys k
    where k.revoked_at is null
  ),
  with_call as (
    select distinct ue.user_id
    from public.usage_events ue
    where ue.user_id in (select id from cohort)
  ),
  cohort_enriched as (
    select
      c.id,
      c.trust_status,
      wk.user_id is not null as has_key,
      wc.user_id is not null as has_call
    from cohort c
    left join with_key wk on wk.user_id = c.id
    left join with_call wc on wc.user_id = c.id
  ),
  stats as (
    select
      count(*)::bigint as total_signups,
      count(*) filter (where has_key)::bigint as total_with_key,
      count(*) filter (where has_call)::bigint as total_with_call,
      count(*) filter (where trust_status = 'blocked' and not has_key)::bigint as total_blocked_no_key,
      count(*) filter (where has_key)::bigint as key_cohort_size,
      count(*) filter (where has_key and has_call)::bigint as key_and_call
    from cohort_enriched
  )
  select
    total_signups,
    total_with_key,
    total_with_call,
    total_blocked_no_key,
    case
      when total_signups = 0 then 0::numeric
      else round(100.0 * total_with_key / total_signups, 1)
    end,
    case
      when key_cohort_size = 0 then 0::numeric
      else round(100.0 * key_and_call / key_cohort_size, 1)
    end,
    case
      when total_signups = 0 then 0::numeric
      else round(100.0 * total_with_call / total_signups, 1)
    end
  from stats;
$$;


create or replace function public.growth_recent_activations(p_days int, p_limit int)
returns table (
  user_id uuid,
  user_email text,
  signup_at timestamptz,
  first_key_at timestamptz,
  first_call_at timestamptz,
  hours_signup_to_call numeric,
  first_operation text
)
language sql
stable
security definer
set search_path = public
as $$
  with global_first_calls as (
    select
      user_id,
      min(created_at) as first_call_at
    from public.usage_events
    group by user_id
  ),
  window_activations as (
    select *
    from global_first_calls
    where (p_days = 0 or first_call_at >= now() - (p_days || ' days')::interval)
  ),
  first_calls as (
    select distinct on (ue.user_id)
      ue.user_id,
      ue.created_at as first_call_at,
      ue.operation as first_operation
    from public.usage_events ue
    inner join window_activations wa
      on wa.user_id = ue.user_id and ue.created_at = wa.first_call_at
  ),
  first_keys as (
    select distinct on (k.user_id)
      k.user_id,
      k.created_at as first_key_at
    from public.api_keys k
    where k.user_id in (select user_id from window_activations)
    order by k.user_id, k.created_at asc
  )
  select
    p.id as user_id,
    p.email as user_email,
    p.created_at as signup_at,
    fk.first_key_at,
    fc.first_call_at,
    round(
      extract(epoch from (fc.first_call_at - p.created_at)) / 3600.0,
      1
    ) as hours_signup_to_call,
    fc.first_operation
  from first_calls fc
  join public.profiles p on p.id = fc.user_id
  left join first_keys fk on fk.user_id = fc.user_id
  order by fc.first_call_at desc
  limit greatest(p_limit, 1);
$$;


create or replace function public.growth_recent_visits(
  p_days int,
  p_limit int,
  p_offset int
)
returns table (
  id bigint,
  created_at timestamptz,
  visitor_id uuid,
  user_id uuid,
  user_email text,
  path text,
  referrer text,
  referral_code text,
  client_ip text,
  country text,
  region text,
  city text,
  device_type text,
  user_agent text,
  converted boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    v.id,
    v.created_at,
    v.visitor_id,
    v.user_id,
    p.email as user_email,
    v.path,
    v.referrer,
    v.referral_code,
    v.client_ip,
    v.country,
    v.region,
    v.city,
    v.device_type,
    v.user_agent,
    (v.user_id is not null or p_visitor.id is not null) as converted
  from public.site_visits v
  left join public.profiles p on p.id = v.user_id
  left join public.profiles p_visitor on p_visitor.visitor_id = v.visitor_id
  where (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
  order by v.created_at desc
  limit greatest(p_limit, 1)
  offset greatest(p_offset, 0);
$$;