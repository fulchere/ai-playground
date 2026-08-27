-- GSC daily snapshots + URL inspection results for /dashboard/pseo

create table if not exists public.gsc_daily_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null,
  site_url text not null,
  pages_in_search int not null default 0,
  pages_indexed int,
  published_count int not null default 0,
  total_clicks int not null default 0,
  total_impressions int not null default 0,
  index_rate numeric(6, 4),
  true_index_rate numeric(6, 4),
  avg_position numeric(8, 2),
  report_json jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (snapshot_date, site_url)
);

create index if not exists gsc_daily_snapshots_date_idx
  on public.gsc_daily_snapshots (snapshot_date desc);

create table if not exists public.gsc_url_inspections (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  path text not null,
  template text,
  verdict text,
  coverage_state text,
  indexing_state text,
  robots_txt_state text,
  page_fetch_state text,
  google_canonical text,
  user_canonical text,
  last_crawl_time timestamptz,
  rich_results_verdict text,
  rich_result_types text[] not null default '{}',
  inspected_at timestamptz not null default now(),
  unique (url)
);

create index if not exists gsc_url_inspections_template_idx
  on public.gsc_url_inspections (template);

create index if not exists gsc_url_inspections_verdict_idx
  on public.gsc_url_inspections (verdict);

create index if not exists gsc_url_inspections_inspected_at_idx
  on public.gsc_url_inspections (inspected_at desc);

alter table public.gsc_daily_snapshots enable row level security;
alter table public.gsc_url_inspections enable row level security;

revoke all on table public.gsc_daily_snapshots from public, anon, authenticated;
revoke all on table public.gsc_url_inspections from public, anon, authenticated;
grant select, insert, update, delete on table public.gsc_daily_snapshots to service_role;
grant select, insert, update, delete on table public.gsc_url_inspections to service_role;

-- pSEO path engagement from site_visits
create or replace function public.pseo_path_visits(p_days int)
returns table (
  path_prefix text,
  pageviews bigint,
  unique_visitors bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with labeled as (
    select
      case
        when v.path like '/screenshots/%' then '/screenshots'
        when v.path like '/pdf/%' then '/pdf'
        when v.path like '/qr-codes/%' then '/qr-codes'
        when v.path like '/comparisons/%' then '/comparisons'
        when v.path like '/alternatives/%' then '/alternatives'
        when v.path like '/integrations/%' then '/integrations'
        when v.path like '/best-api/%' then '/best-api'
        else null
      end as path_prefix,
      v.visitor_id
    from public.site_visits v
    where
      (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
      and (
        v.path like '/screenshots/%'
        or v.path like '/pdf/%'
        or v.path like '/qr-codes/%'
        or v.path like '/comparisons/%'
        or v.path like '/alternatives/%'
        or v.path like '/integrations/%'
        or v.path like '/best-api/%'
      )
  )
  select
    l.path_prefix,
    count(*)::bigint as pageviews,
    count(distinct l.visitor_id)::bigint as unique_visitors
  from labeled l
  where l.path_prefix is not null
  group by l.path_prefix
  order by pageviews desc;
$$;

revoke all on function public.pseo_path_visits(int) from public, anon, authenticated;
grant execute on function public.pseo_path_visits(int) to service_role;
