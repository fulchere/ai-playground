-- Local identity tables for Studio Postgres. Replaces Supabase Auth:
-- users are created by the GitHub OAuth / magic-link callbacks, sessions
-- are HMAC cookies (src/lib/auth/session-cookie.ts), and magic links are
-- hashed, single-use rows here instead of Supabase OTP emails.

create table public.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  github_id text unique,
  github_username text,
  signup_provider text not null default 'email'
    check (signup_provider in ('email', 'github')),
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);

create unique index users_email_unique
  on public.users (lower(email)) where email is not null;

create table public.magic_link_tokens (
  token_hash text primary key,
  email text not null,
  intent text not null default 'login'
    check (intent in ('login', 'signup')),
  next_path text,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index magic_link_tokens_email_created_idx
  on public.magic_link_tokens (email, created_at desc);

-- First-party growth events, replacing @vercel/analytics track().
create table public.app_events (
  id bigint generated always as identity primary key,
  name text not null,
  properties jsonb not null default '{}'::jsonb,
  user_id uuid,
  created_at timestamptz not null default now()
);

create index app_events_name_created_idx
  on public.app_events (name, created_at desc);
