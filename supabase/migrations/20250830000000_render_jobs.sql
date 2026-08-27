-- Durable render jobs (screenshot / PDF) replacing in-memory Map

create table if not exists public.render_jobs (
  id text primary key,
  type text not null check (type in ('screenshot', 'pdf')),
  status text not null check (status in ('pending', 'processing', 'completed', 'failed')),
  payload jsonb not null default '{}',
  result_url text,
  display_url text,
  content_type text,
  share_slug text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists render_jobs_status_created_idx
  on public.render_jobs (status, created_at desc);

create index if not exists render_jobs_created_idx
  on public.render_jobs (created_at desc);

alter table public.render_jobs enable row level security;

-- Service role only; no anon/authenticated policies (API uses service client)
