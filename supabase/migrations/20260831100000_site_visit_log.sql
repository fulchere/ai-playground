-- Per-visit context fields + admin paginated visit log RPCs

alter table public.site_visits
  add column if not exists client_ip text,
  add column if not exists user_agent text,
  add column if not exists device_type text,
  add column if not exists country text,
  add column if not exists region text,
  add column if not exists city text,
  add column if not exists referral_code text;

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
    (
      v.user_id is not null
      or exists (
        select 1
        from public.profiles p2
        where p2.visitor_id = v.visitor_id
      )
    ) as converted
  from public.site_visits v
  left join public.profiles p on p.id = v.user_id
  where (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
  order by v.created_at desc
  limit greatest(p_limit, 1)
  offset greatest(p_offset, 0);
$$;

create or replace function public.growth_recent_visits_count(p_days int)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::bigint
  from public.site_visits v
  where (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval);
$$;

revoke all on function public.growth_recent_visits(int, int, int) from public;
revoke all on function public.growth_recent_visits_count(int) from public;
revoke all on function public.growth_recent_visits(int, int, int) from anon, authenticated;
revoke all on function public.growth_recent_visits_count(int) from anon, authenticated;

grant execute on function public.growth_recent_visits(int, int, int) to service_role;
grant execute on function public.growth_recent_visits_count(int) to service_role;
