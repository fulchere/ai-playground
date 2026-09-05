-- Exclude synthetic pSEO padding domains from admin failure dashboards.
-- appN.example-saas.io targets are NXDOMAIN fillers and create noise, not signal.

create or replace function public.growth_render_jobs_recent_failures(p_days int, p_limit int)
returns table (
  id text,
  type text,
  created_at timestamptz,
  error text,
  target text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id,
    r.type,
    r.created_at,
    coalesce(r.error, '(no message)') as error,
    case
      when nullif(r.payload->>'url', '') is not null then r.payload->>'url'
      when nullif(r.payload->>'html', '') is not null then 'html-body'
      else 'no url'
    end as target
  from public.render_jobs r
  where r.status = 'failed'
    and (p_days = 0 or r.created_at >= now() - (p_days || ' days')::interval)
    and coalesce(r.payload->>'url', '') not ilike '%example-saas.io%'
  order by r.created_at desc
  limit greatest(p_limit, 1);
$$;

create or replace function public.growth_render_jobs_error_breakdown(p_days int)
returns table (
  error text,
  job_count bigint,
  screenshot_count bigint,
  pdf_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(r.error, '(no message)') as error,
    count(*)::bigint as job_count,
    count(*) filter (where r.type = 'screenshot')::bigint as screenshot_count,
    count(*) filter (where r.type = 'pdf')::bigint as pdf_count
  from public.render_jobs r
  where r.status = 'failed'
    and (p_days = 0 or r.created_at >= now() - (p_days || ' days')::interval)
    and coalesce(r.payload->>'url', '') not ilike '%example-saas.io%'
  group by coalesce(r.error, '(no message)')
  order by job_count desc;
$$;

revoke all on function public.growth_render_jobs_recent_failures(int, int) from public;
revoke all on function public.growth_render_jobs_error_breakdown(int) from public;

revoke all on function public.growth_render_jobs_recent_failures(int, int) from anon, authenticated;
revoke all on function public.growth_render_jobs_error_breakdown(int) from anon, authenticated;

grant execute on function public.growth_render_jobs_recent_failures(int, int) to service_role;
grant execute on function public.growth_render_jobs_error_breakdown(int) to service_role;
