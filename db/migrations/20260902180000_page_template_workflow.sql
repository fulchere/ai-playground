-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20260902180000_page_template_workflow.sql (Supabase original kept for provenance).
alter type public.page_template add value if not exists 'workflow';