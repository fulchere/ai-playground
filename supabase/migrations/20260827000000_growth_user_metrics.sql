-- Growth user metrics for /dashboard/growth (admin-only via service_role RPCs)
-- p_days = 0 means all time (no lower date bound). Positive p_days = trailing window.

create index if not exists profiles_created_at_idx
  on public.profiles (created_at);

create index if not exists usage_events_created_at_idx
  on public.usage_events (created_at);

create or replace function public.growth_user_summary(p_days int)
returns table (
  signups bigint,
  unique_active bigint,
  unique_operations bigint,
  avg_signups_per_day numeric,
  period_days int
)
language sql
stable
security definer
set search_path = public
as $$
  with signup_filtered as (
    select *
    from public.profiles
    where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  ),
  usage_filtered as (
    select *
    from public.usage_events
    where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  ),
  signup_agg as (
    select
      count(*)::bigint as signup_count,
      case
        when count(*) = 0 then null::int
        else (
          date(max(created_at) at time zone 'UTC')
            - date(min(created_at) at time zone 'UTC')
            + 1
        )::int
      end as span_days
    from signup_filtered
  ),
  usage_agg as (
    select
      count(distinct user_id)::bigint as unique_active,
      count(distinct operation)::bigint as unique_operations
    from usage_filtered
  )
  select
    sa.signup_count,
    ua.unique_active,
    ua.unique_operations,
    case
      when sa.signup_count = 0 then 0::numeric
      when p_days > 0 then round((sa.signup_count::numeric / p_days), 2)
      else round((sa.signup_count::numeric / greatest(sa.span_days, 1)), 2)
    end,
    case
      when sa.signup_count = 0 then
        case when p_days = 0 then 0 else p_days end
      when p_days > 0 then p_days
      else greatest(sa.span_days, 1)
    end
  from signup_agg sa
  cross join usage_agg ua;
$$;

create or replace function public.growth_signups_over_time(p_days int)
returns table (
  signup_date date,
  signup_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    (date_trunc('day', created_at at time zone 'UTC'))::date as signup_date,
    count(*)::bigint as signup_count
  from public.profiles
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by 1
  order by 1;
$$;

create or replace function public.growth_top_operations(p_days int, p_limit int)
returns table (
  operation_name text,
  operation_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    operation as operation_name,
    count(*)::bigint as operation_count
  from public.usage_events
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by operation
  order by operation_count desc
  limit greatest(p_limit, 1);
$$;

create or replace function public.growth_usage_heatmap(p_days int)
returns table (
  day_of_week int,
  hour int,
  event_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    extract(dow from created_at at time zone 'UTC')::int as day_of_week,
    extract(hour from created_at at time zone 'UTC')::int as hour,
    count(*)::bigint as event_count
  from public.usage_events
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by 1, 2
  order by 1, 2;
$$;

revoke all on function public.growth_user_summary(int) from public;
revoke all on function public.growth_signups_over_time(int) from public;
revoke all on function public.growth_top_operations(int, int) from public;
revoke all on function public.growth_usage_heatmap(int) from public;

grant execute on function public.growth_user_summary(int) to service_role;
grant execute on function public.growth_signups_over_time(int) to service_role;
grant execute on function public.growth_top_operations(int, int) to service_role;
grant execute on function public.growth_usage_heatmap(int) to service_role;
