-- x402 commerce events + growth admin RPCs for /dashboard/growth (Usage metrics)

create table if not exists public.x402_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  operation text not null,
  route_path text not null,
  event_type text not null check (event_type in ('challenge', 'settled', 'failed')),
  amount_usdc_micro bigint,
  network text not null default 'eip155:8453',
  http_status int,
  error_message text,
  idempotency_key text
);

create index if not exists x402_events_created_at_idx
  on public.x402_events (created_at desc);

create index if not exists x402_events_operation_created_idx
  on public.x402_events (operation, created_at desc);

create index if not exists x402_events_type_created_idx
  on public.x402_events (event_type, created_at desc);

alter table public.x402_events enable row level security;

-- API-key path metrics (credits + calls per operation)
create or replace function public.growth_api_key_metrics(p_days int)
returns table (
  operation_name text,
  call_count bigint,
  credits_sum numeric,
  unique_users bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    operation as operation_name,
    count(*)::bigint as call_count,
    coalesce(sum(credits), 0)::numeric as credits_sum,
    count(distinct user_id)::bigint as unique_users
  from public.usage_events
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by operation
  order by call_count desc;
$$;

create or replace function public.growth_x402_summary(p_days int)
returns table (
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
    count(*) filter (where event_type = 'challenge')::bigint as challenges,
    count(*) filter (where event_type = 'settled')::bigint as settled,
    count(*) filter (where event_type = 'failed')::bigint as failed,
    coalesce(sum(amount_usdc_micro) filter (where event_type = 'settled'), 0)::bigint as usdc_micro_sum
  from public.x402_events
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval);
$$;

create or replace function public.growth_x402_by_operation(p_days int)
returns table (
  operation_name text,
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
    operation as operation_name,
    count(*) filter (where event_type = 'challenge')::bigint as challenges,
    count(*) filter (where event_type = 'settled')::bigint as settled,
    count(*) filter (where event_type = 'failed')::bigint as failed,
    coalesce(sum(amount_usdc_micro) filter (where event_type = 'settled'), 0)::bigint as usdc_micro_sum
  from public.x402_events
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by operation
  order by settled desc, challenges desc;
$$;

create or replace function public.growth_x402_over_time(p_days int)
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
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by 1
  order by 1;
$$;

create or replace function public.growth_api_calls_over_time(p_days int)
returns table (
  event_date date,
  operation_name text,
  api_key_calls bigint,
  x402_settled bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with days as (
    select (date_trunc('day', created_at at time zone 'UTC'))::date as event_date,
           operation as operation_name,
           count(*)::bigint as api_key_calls
    from public.usage_events
    where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
    group by 1, 2
  ),
  x402 as (
    select (date_trunc('day', created_at at time zone 'UTC'))::date as event_date,
           operation as operation_name,
           count(*)::bigint as x402_settled
    from public.x402_events
    where event_type = 'settled'
      and (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
    group by 1, 2
  ),
  combined as (
    select event_date, operation_name from days
    union
    select event_date, operation_name from x402
  )
  select
    c.event_date,
    c.operation_name,
    coalesce(d.api_key_calls, 0)::bigint as api_key_calls,
    coalesce(x.x402_settled, 0)::bigint as x402_settled
  from combined c
  left join days d
    on d.event_date = c.event_date and d.operation_name = c.operation_name
  left join x402 x
    on x.event_date = c.event_date and x.operation_name = c.operation_name
  order by c.event_date, c.operation_name;
$$;

create or replace function public.growth_x402_recent(p_limit int)
returns table (
  id uuid,
  created_at timestamptz,
  operation_name text,
  route_path text,
  amount_usdc_micro bigint,
  network text,
  http_status int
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
    amount_usdc_micro,
    network,
    http_status
  from public.x402_events
  where event_type = 'settled'
  order by created_at desc
  limit greatest(p_limit, 1);
$$;

create or replace function public.growth_render_jobs_summary(p_days int)
returns table (
  job_type text,
  pending bigint,
  processing bigint,
  completed bigint,
  failed bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    type as job_type,
    count(*) filter (where status = 'pending')::bigint as pending,
    count(*) filter (where status = 'processing')::bigint as processing,
    count(*) filter (where status = 'completed')::bigint as completed,
    count(*) filter (where status = 'failed')::bigint as failed
  from public.render_jobs
  where (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
  group by type
  order by type;
$$;

revoke all on function public.growth_api_key_metrics(int) from public;
revoke all on function public.growth_x402_summary(int) from public;
revoke all on function public.growth_x402_by_operation(int) from public;
revoke all on function public.growth_x402_over_time(int) from public;
revoke all on function public.growth_api_calls_over_time(int) from public;
revoke all on function public.growth_x402_recent(int) from public;
revoke all on function public.growth_render_jobs_summary(int) from public;

revoke all on function public.growth_api_key_metrics(int) from anon, authenticated;
revoke all on function public.growth_x402_summary(int) from anon, authenticated;
revoke all on function public.growth_x402_by_operation(int) from anon, authenticated;
revoke all on function public.growth_x402_over_time(int) from anon, authenticated;
revoke all on function public.growth_api_calls_over_time(int) from anon, authenticated;
revoke all on function public.growth_x402_recent(int) from anon, authenticated;
revoke all on function public.growth_render_jobs_summary(int) from anon, authenticated;

grant execute on function public.growth_api_key_metrics(int) to service_role;
grant execute on function public.growth_x402_summary(int) to service_role;
grant execute on function public.growth_x402_by_operation(int) to service_role;
grant execute on function public.growth_x402_over_time(int) to service_role;
grant execute on function public.growth_api_calls_over_time(int) to service_role;
grant execute on function public.growth_x402_recent(int) to service_role;
grant execute on function public.growth_render_jobs_summary(int) to service_role;
