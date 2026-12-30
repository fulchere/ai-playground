-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20260901000000_public_stats_rls.sql (Supabase original kept for provenance).


revoke all on table public.public_stats from public;