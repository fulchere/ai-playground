-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs
-- Source: supabase/migrations/20260906120000_evidence_subscriptions.sql (Supabase original kept for provenance).

create table if not exists public.evidence_subscriptions (
  user_id uuid primary key references public.users (id) on delete cascade,
  plan text not null check (plan in ('starter', 'pro', 'business')),
  stripe_subscription_id text unique,
  stripe_price_id text,
  status text not null default 'active'
    check (status in ('active', 'past_due', 'canceled', 'incomplete', 'trialing')),
  packs_per_month integer not null check (packs_per_month > 0),
  packs_used_period integer not null default 0 check (packs_used_period >= 0),
  period_start timestamptz,
  period_end timestamptz,
  default_retention_days integer not null default 90
    check (default_retention_days in (7, 30, 90, 365, 2555)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


create index if not exists evidence_subscriptions_status_idx
  on public.evidence_subscriptions (status);


create index if not exists evidence_subscriptions_stripe_sub_idx
  on public.evidence_subscriptions (stripe_subscription_id)
  where stripe_subscription_id is not null;