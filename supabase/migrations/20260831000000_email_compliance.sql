-- Email compliance: marketing opt-out, suppressions, unsubscribe tokens

create table if not exists public.marketing_opt_out (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  opted_out_at timestamptz not null default now(),
  source text not null default 'unsubscribe_link'
    check (source in ('unsubscribe_link', 'one_click_post', 'admin'))
);

create table if not exists public.email_suppressions (
  email text primary key,
  reason text not null check (reason in ('bounce', 'complaint', 'manual')),
  suppressed_at timestamptz not null default now(),
  resend_event_id text,
  metadata jsonb not null default '{}'
);

create table if not exists public.email_unsubscribe_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  used_at timestamptz
);

create index if not exists email_suppressions_reason_idx
  on public.email_suppressions (reason);

create index if not exists email_unsubscribe_tokens_user_idx
  on public.email_unsubscribe_tokens (user_id);

alter table public.marketing_opt_out enable row level security;
alter table public.email_suppressions enable row level security;
alter table public.email_unsubscribe_tokens enable row level security;

create policy "Users read own marketing opt out"
  on public.marketing_opt_out for select
  using (auth.uid() = user_id);
