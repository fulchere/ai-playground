-- ForgeKit programmatic SEO schema

create type public.page_status as enum (
  'draft',
  'published',
  'noindex',
  'archived'
);

create type public.page_template as enum (
  'screenshot',
  'pdf',
  'qr',
  'comparison',
  'alternative',
  'best_api',
  'integration',
  'hub',
  'tool'
);

create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  template public.page_template not null,
  category text,
  title text not null,
  meta_title text,
  meta_description text,
  attributes jsonb not null default '{}',
  tags text[] not null default '{}',
  status public.page_status not null default 'draft',
  content_hash text,
  word_count integer not null default 0,
  uniqueness_score numeric(5, 2),
  data_point_count integer not null default 0,
  traffic_score numeric(10, 2) default 0,
  impressions_90d integer default 0,
  indexed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pages_template_status_idx on public.pages (template, status);
create index pages_category_idx on public.pages (category) where status = 'published';
create index pages_tags_gin_idx on public.pages using gin (tags);
create index pages_attributes_gin_idx on public.pages using gin (attributes);

create table public.page_data_points (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  key text not null,
  value jsonb not null,
  source text not null,
  created_at timestamptz not null default now(),
  unique (page_id, key)
);

create index page_data_points_page_idx on public.page_data_points (page_id);

create table public.page_links (
  id uuid primary key default gen_random_uuid(),
  source_page_id uuid not null references public.pages (id) on delete cascade,
  target_page_id uuid not null references public.pages (id) on delete cascade,
  link_type text not null check (link_type in ('hub', 'sibling', 'cross_category', 'editorial')),
  anchor_text text not null,
  created_at timestamptz not null default now(),
  unique (source_page_id, target_page_id, link_type)
);

create index page_links_source_idx on public.page_links (source_page_id);
create index page_links_target_idx on public.page_links (target_page_id);

create table public.competitors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  pricing_tiers jsonb not null default '[]',
  feature_matrix jsonb not null default '{}',
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  last_verified timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.publish_queue (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  scheduled_for timestamptz not null default now(),
  published_at timestamptz,
  batch_id text,
  created_at timestamptz not null default now()
);

create index publish_queue_scheduled_idx on public.publish_queue (scheduled_for)
  where published_at is null;

-- Public read for published pages (SEO content is public)
alter table public.pages enable row level security;
alter table public.page_data_points enable row level security;
alter table public.page_links enable row level security;
alter table public.competitors enable row level security;

create policy "Public read published pages"
  on public.pages for select
  using (status = 'published');

create policy "Public read page data points"
  on public.page_data_points for select
  using (
    exists (
      select 1 from public.pages p
      where p.id = page_id and p.status = 'published'
    )
  );

create policy "Public read page links"
  on public.page_links for select
  using (true);

create policy "Public read competitors"
  on public.competitors for select
  using (true);
