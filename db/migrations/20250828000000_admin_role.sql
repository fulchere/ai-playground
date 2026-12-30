-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20250828000000_admin_role.sql (Supabase original kept for provenance).

alter table public.profiles
  add column if not exists is_admin boolean not null default false;


create index if not exists profiles_is_admin_idx on public.profiles (is_admin) where is_admin = true;


drop trigger if exists protect_profiles_is_admin on public.profiles;

update public.profiles
set is_admin = true
where lower(email) = lower('fulchere@msu.edu');