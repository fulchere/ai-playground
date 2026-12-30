-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20250829000000_signup_trust.sql (Supabase original kept for provenance).

create type public.trust_status as enum ('pending', 'trusted', 'blocked');


alter table public.profiles
  add column if not exists github_id text,
  add column if not exists github_username text,
  add column if not exists github_account_created_at timestamptz,
  add column if not exists github_public_repos integer,
  add column if not exists github_followers integer,
  add column if not exists signup_ip text,
  add column if not exists trust_status public.trust_status not null default 'pending',
  add column if not exists trust_block_reason text;


create unique index if not exists profiles_github_id_idx
  on public.profiles (github_id)
  where github_id is not null;


create index if not exists profiles_trust_status_idx
  on public.profiles (trust_status)
  where trust_status = 'blocked';


create table if not exists public.signup_trust_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  signals jsonb not null default '{}',
  decision public.trust_status not null,
  block_reason text,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);


create index if not exists signup_trust_checks_user_idx
  on public.signup_trust_checks (user_id, created_at desc);


create index if not exists signup_trust_checks_decision_idx
  on public.signup_trust_checks (decision, created_at desc);


update public.profiles
set trust_status = 'trusted'
where trust_status = 'pending'
  and created_at < now();