-- Product vs discovery x402 time series + recent payment failures for growth dashboard

create or replace function public.growth_x402_over_time_product(p_days int)
returns table (
  event_date date,
  challenges bigint,
  settled bigint,
  failed bigint,
  usdc_micro_sum bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    (date_trunc('day', created_at at time zone 'UTC'))::date as event_date,
    count(*) filter (where event_type = 'challenge')::bigint as challenges,
    count(*) filter (where event_type = 'settled')::bigint as settled,
    count(*) filter (where event_type = 'failed')::bigint as failed,
    coalesce(sum(amount_usdc_micro) filter (where event_type = 'settled'), 0)::bigint as usdc_micro_sum
  from public.x402_events
  where operation <> 'discovery'
    and (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by 1
  order by 1;
$$;

create or replace function public.growth_x402_over_time_discovery(p_days int)
returns table (
  event_date date,
  challenges bigint,
  settled bigint,
  failed bigint,
  usdc_micro_sum bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    (date_trunc('day', created_at at time zone 'UTC'))::date as event_date,
    count(*) filter (where event_type = 'challenge')::bigint as challenges,
    count(*) filter (where event_type = 'settled')::bigint as settled,
    count(*) filter (where event_type = 'failed')::bigint as failed,
    coalesce(sum(amount_usdc_micro) filter (where event_type = 'settled'), 0)::bigint as usdc_micro_sum
  from public.x402_events
  where operation = 'discovery'
    and (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by 1
  order by 1;
$$;

create or replace function public.growth_x402_recent_failures(p_limit int)
returns table (
  id uuid,
  created_at timestamptz,
  operation_name text,
  route_path text,
  http_status int,
  error_message text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    id,
    created_at,
    operation,
    route_path,
    http_status,
    error_message
  from public.x402_events
  where event_type = 'failed'
  order by created_at desc
  limit greatest(p_limit, 1);
$$;

revoke all on function public.growth_x402_over_time_product(int) from public;
revoke all on function public.growth_x402_over_time_discovery(int) from public;
revoke all on function public.growth_x402_recent_failures(int) from public;

revoke all on function public.growth_x402_over_time_product(int) from anon, authenticated;
revoke all on function public.growth_x402_over_time_discovery(int) from anon, authenticated;
revoke all on function public.growth_x402_recent_failures(int) from anon, authenticated;

grant execute on function public.growth_x402_over_time_product(int) to service_role;
grant execute on function public.growth_x402_over_time_discovery(int) to service_role;
grant execute on function public.growth_x402_recent_failures(int) to service_role;
