-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20260905120000_evidence_binaries_purged.sql (Supabase original kept for provenance).

alter table public.evidence_packs
  add column if not exists binaries_purged_at timestamptz;


create index if not exists evidence_packs_due_purge_idx
  on public.evidence_packs (retained_until)
  where status = 'completed'
    and binaries_purged_at is null
    and retained_until is not null;