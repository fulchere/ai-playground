-- Attested Evidence Packs (AEP) — durable packs, artifacts, custody log

create table if not exists public.evidence_packs (
  id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  status text not null check (status in ('pending', 'processing', 'completed', 'failed')),
  pack_type text not null default 'standard' check (pack_type in ('standard', 'map')),
  url text not null,
  final_url text,
  retention_days integer not null default 30
    check (retention_days in (7, 30, 90, 365, 2555)),
  retained_until timestamptz,
  credits_charged numeric(10, 2) not null default 10,
  pack_root_sha256 text,
  manifest jsonb,
  metadata jsonb not null default '{}',
  error text,
  webhook_url text,
  r2_prefix text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists evidence_packs_user_created_idx
  on public.evidence_packs (user_id, created_at desc);

create index if not exists evidence_packs_status_created_idx
  on public.evidence_packs (status, created_at desc);

create index if not exists evidence_packs_retained_until_idx
  on public.evidence_packs (retained_until)
  where status = 'completed';

create table if not exists public.evidence_artifacts (
  id bigserial primary key,
  pack_id text not null references public.evidence_packs (id) on delete cascade,
  name text not null,
  role text not null,
  sha256 text not null,
  bytes integer not null default 0,
  media_type text not null,
  r2_key text,
  created_at timestamptz not null default now(),
  unique (pack_id, name)
);

create index if not exists evidence_artifacts_pack_idx
  on public.evidence_artifacts (pack_id);

create table if not exists public.evidence_custody_events (
  id bigserial primary key,
  pack_id text not null references public.evidence_packs (id) on delete cascade,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  detail text,
  prev_hash text,
  entry_hash text not null
);

create index if not exists evidence_custody_pack_idx
  on public.evidence_custody_events (pack_id, id);

-- Tombstones retained after binary expiry (verify-without-file)
create table if not exists public.evidence_tombstones (
  pack_id text primary key,
  pack_root_sha256 text not null,
  artifact_hashes jsonb not null default '{}',
  rfc3161_tsr_b64 text,
  ots_b64 text,
  key_id text,
  created_at timestamptz not null default now(),
  retained_until timestamptz
);

alter table public.evidence_packs enable row level security;
alter table public.evidence_artifacts enable row level security;
alter table public.evidence_custody_events enable row level security;
alter table public.evidence_tombstones enable row level security;

-- Service role only (API uses service client); no anon policies
