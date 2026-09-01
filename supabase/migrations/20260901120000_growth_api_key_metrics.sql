-- API key lifecycle metrics for /dashboard/growth (admin-only via service_role RPCs)
-- p_days = 0 means all time (no lower date bound). Positive p_days = trailing window.

create index if not exists api_keys_created_at_idx
  on public.api_keys (created_at);

create index if not exists api_keys_revoked_at_idx
  on public.api_keys (revoked_at)
  where revoked_at is not null;

create index if not exists usage_events_api_key_created_idx
  on public.usage_events (api_key_id, created_at desc);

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
    order by k.user_id, k.created_at asc
  ),
  first_call as (
    select
      ue.user_id,
      min(ue.created_at) as first_call_at
    from public.usage_events ue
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
  with created as (
    select
      (date_trunc('day', k.created_at at time zone 'UTC'))::date as event_date,
      count(*)::bigint as keys_created,
      count(*) filter (
        where k.name = 'Default'
          and k.created_at <= p2.created_at + interval '5 minutes'
          and k.id = (
            select k2.id
            from public.api_keys k2
            where k2.user_id = k.user_id
            order by k2.created_at asc
            limit 1
          )
      )::bigint as keys_auto_created
    from public.api_keys k
    join public.profiles p2 on p2.id = k.user_id
    where (p_days = 0 or k.created_at >= now() - (p_days || ' days')::interval)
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
  )
  select
    (select count(*)::bigint from cohort),
    (select count(*)::bigint from cohort c join with_key wk on wk.user_id = c.id),
    (select count(*)::bigint from cohort c join with_call wc on wc.user_id = c.id),
    (
      select count(*)::bigint
      from cohort c
      left join with_key wk on wk.user_id = c.id
      where c.trust_status = 'blocked' and wk.user_id is null
    ),
    (
      select case
        when count(*) = 0 then 0::numeric
        else round(
          100.0 * count(*) filter (where wk.user_id is not null) / count(*),
          1
        )
      end
      from cohort c
      left join with_key wk on wk.user_id = c.id
    ),
    (
      select case
        when count(*) filter (where wk.user_id is not null) = 0 then 0::numeric
        else round(
          100.0 * count(*) filter (where wk.user_id is not null and wc.user_id is not null)
            / count(*) filter (where wk.user_id is not null),
          1
        )
      end
      from cohort c
      left join with_key wk on wk.user_id = c.id
      left join with_call wc on wc.user_id = c.id
    ),
    (
      select case
        when count(*) = 0 then 0::numeric
        else round(
          100.0 * count(*) filter (where wc.user_id is not null) / count(*),
          1
        )
      end
      from cohort c
      left join with_call wc on wc.user_id = c.id
    );
$$;

create or replace function public.growth_activations_over_time(p_days int)
returns table (
  activation_date date,
  activation_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with first_calls as (
    select
      user_id,
      min(created_at) as first_call_at
    from public.usage_events
    group by user_id
  )
  select
    (date_trunc('day', first_call_at at time zone 'UTC'))::date as activation_date,
    count(*)::bigint as activation_count
  from first_calls
  where (p_days = 0 or first_call_at >= now() - (p_days || ' days')::interval)
  group by 1
  order by 1;
$$;

create or replace function public.growth_usage_by_key_type(p_days int)
returns table (
  key_type text,
  call_count bigint,
  credits_sum numeric,
  unique_keys bigint,
  unique_users bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(k.key_type, 'secret') as key_type,
    count(*)::bigint as call_count,
    coalesce(sum(ue.credits), 0)::numeric as credits_sum,
    count(distinct ue.api_key_id)::bigint as unique_keys,
    count(distinct ue.user_id)::bigint as unique_users
  from public.usage_events ue
  left join public.api_keys k on k.id = ue.api_key_id
  where (p_days = 0 or ue.created_at >= now() - (p_days || ' days')::interval)
  group by 1
  order by call_count desc;
$$;

create or replace function public.growth_recent_api_keys(
  p_days int,
  p_limit int,
  p_offset int
)
returns table (
  id uuid,
  created_at timestamptz,
  key_prefix text,
  key_type text,
  name text,
  user_id uuid,
  user_email text,
  last_used_at timestamptz,
  revoked_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    k.id,
    k.created_at,
    k.key_prefix,
    k.key_type,
    k.name,
    k.user_id,
    p.email as user_email,
    k.last_used_at,
    k.revoked_at
  from public.api_keys k
  left join public.profiles p on p.id = k.user_id
  where (p_days = 0 or k.created_at >= now() - (p_days || ' days')::interval)
  order by k.created_at desc
  limit greatest(p_limit, 1)
  offset greatest(p_offset, 0);
$$;

create or replace function public.growth_recent_api_keys_count(p_days int)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::bigint
  from public.api_keys k
  where (p_days = 0 or k.created_at >= now() - (p_days || ' days')::interval);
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
  with first_calls as (
    select distinct on (ue.user_id)
      ue.user_id,
      ue.created_at as first_call_at,
      ue.operation as first_operation
    from public.usage_events ue
    order by ue.user_id, ue.created_at asc
  ),
  first_keys as (
    select distinct on (k.user_id)
      k.user_id,
      k.created_at as first_key_at
    from public.api_keys k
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
  where (p_days = 0 or fc.first_call_at >= now() - (p_days || ' days')::interval)
  order by fc.first_call_at desc
  limit greatest(p_limit, 1);
$$;

revoke all on function public.growth_api_keys_summary(int) from public;
revoke all on function public.growth_api_keys_created_over_time(int) from public;
revoke all on function public.growth_activation_funnel(int) from public;
revoke all on function public.growth_activations_over_time(int) from public;
revoke all on function public.growth_usage_by_key_type(int) from public;
revoke all on function public.growth_recent_api_keys(int, int, int) from public;
revoke all on function public.growth_recent_api_keys_count(int) from public;
revoke all on function public.growth_recent_activations(int, int) from public;

revoke all on function public.growth_api_keys_summary(int) from anon, authenticated;
revoke all on function public.growth_api_keys_created_over_time(int) from anon, authenticated;
revoke all on function public.growth_activation_funnel(int) from anon, authenticated;
revoke all on function public.growth_activations_over_time(int) from anon, authenticated;
revoke all on function public.growth_usage_by_key_type(int) from anon, authenticated;
revoke all on function public.growth_recent_api_keys(int, int, int) from anon, authenticated;
revoke all on function public.growth_recent_api_keys_count(int) from anon, authenticated;
revoke all on function public.growth_recent_activations(int, int) from anon, authenticated;

grant execute on function public.growth_api_keys_summary(int) to service_role;
grant execute on function public.growth_api_keys_created_over_time(int) to service_role;
grant execute on function public.growth_activation_funnel(int) to service_role;
grant execute on function public.growth_activations_over_time(int) to service_role;
grant execute on function public.growth_usage_by_key_type(int) to service_role;
grant execute on function public.growth_recent_api_keys(int, int, int) to service_role;
grant execute on function public.growth_recent_api_keys_count(int) to service_role;
grant execute on function public.growth_recent_activations(int, int) to service_role;
