-- Site visit metrics for /dashboard/growth
-- Anonymous pageviews keyed by fk_vid cookie; linked to profiles.visitor_id on signup.

alter table public.profiles
  add column if not exists visitor_id uuid;

create index if not exists profiles_visitor_id_idx
  on public.profiles (visitor_id)
  where visitor_id is not null;

create table if not exists public.site_visits (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  user_id uuid references public.profiles (id) on delete set null,
  path text not null,
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists site_visits_created_at_idx
  on public.site_visits (created_at);

create index if not exists site_visits_visitor_created_idx
  on public.site_visits (visitor_id, created_at desc);

create index if not exists site_visits_path_created_idx
  on public.site_visits (path, created_at desc);

create index if not exists site_visits_user_id_idx
  on public.site_visits (user_id)
  where user_id is not null;

alter table public.site_visits enable row level security;
revoke all on table public.site_visits from public;
revoke all on table public.site_visits from anon, authenticated;
grant select, insert on table public.site_visits to service_role;
grant usage, select on sequence public.site_visits_id_seq to service_role;

create or replace function public.growth_visit_summary(p_days int)
returns table (
  pageviews bigint,
  unique_visitors bigint,
  converted_visitors bigint,
  unconverted_visitors bigint,
  conversion_pct numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with visit_filtered as (
    select
      v.visitor_id,
      (
        v.user_id is not null
        or exists (
          select 1
          from public.profiles p
          where p.visitor_id = v.visitor_id
        )
      ) as converted
    from public.site_visits v
    where (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
  ),
  unique_visitors as (
    select visitor_id, bool_or(converted) as converted
    from visit_filtered
    group by visitor_id
  )
  select
    (select count(*)::bigint from visit_filtered),
    (select count(*)::bigint from unique_visitors),
    (select count(*)::bigint from unique_visitors where converted),
    (select count(*)::bigint from unique_visitors where not converted),
    case
      when (select count(*) from unique_visitors) = 0 then 0::numeric
      else round(
        (
          (select count(*) from unique_visitors where converted)::numeric
          / (select count(*) from unique_visitors)::numeric
        ) * 100,
        1
      )
    end;
$$;

create or replace function public.growth_visits_over_time(p_days int)
returns table (
  visit_date date,
  pageviews bigint,
  unique_visitors bigint,
  unconverted_visitors bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with visit_filtered as (
    select
      (date_trunc('day', v.created_at at time zone 'UTC'))::date as visit_date,
      v.visitor_id,
      (
        v.user_id is not null
        or exists (
          select 1
          from public.profiles p
          where p.visitor_id = v.visitor_id
        )
      ) as converted
    from public.site_visits v
    where (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
  ),
  visitor_day as (
    select
      visit_date,
      visitor_id,
      bool_or(converted) as converted,
      count(*) as pageviews
    from visit_filtered
    group by 1, 2
  )
  select
    visit_date,
    sum(pageviews)::bigint as pageviews,
    count(*)::bigint as unique_visitors,
    count(*) filter (where not converted)::bigint as unconverted_visitors
  from visitor_day
  group by visit_date
  order by visit_date;
$$;

create or replace function public.growth_unconverted_paths(p_days int, p_limit int)
returns table (
  path text,
  visitor_count bigint,
  pageviews bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with visit_filtered as (
    select
      v.path,
      v.visitor_id,
      (
        v.user_id is not null
        or exists (
          select 1
          from public.profiles p
          where p.visitor_id = v.visitor_id
        )
      ) as converted
    from public.site_visits v
    where (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
  ),
  unconverted as (
    select visitor_id
    from visit_filtered
    group by visitor_id
    having bool_or(converted) = false
  )
  select
    vf.path,
    count(distinct vf.visitor_id)::bigint as visitor_count,
    count(*)::bigint as pageviews
  from visit_filtered vf
  where vf.visitor_id in (select visitor_id from unconverted)
  group by vf.path
  order by visitor_count desc, pageviews desc
  limit greatest(p_limit, 1);
$$;

revoke all on function public.growth_visit_summary(int) from public;
revoke all on function public.growth_visits_over_time(int) from public;
revoke all on function public.growth_unconverted_paths(int, int) from public;
revoke all on function public.growth_visit_summary(int) from anon, authenticated;
revoke all on function public.growth_visits_over_time(int) from anon, authenticated;
revoke all on function public.growth_unconverted_paths(int, int) from anon, authenticated;

grant execute on function public.growth_visit_summary(int) to service_role;
grant execute on function public.growth_visits_over_time(int) to service_role;
grant execute on function public.growth_unconverted_paths(int, int) to service_role;
