-- Growth loops: email, alerts, referrals, public stats, shareable results

alter table public.profiles
  add column if not exists last_active_at timestamptz,
  add column if not exists referral_code text unique,
  add column if not exists referred_by uuid references public.profiles (id) on delete set null,
  add column if not exists downgraded_at timestamptz,
  add column if not exists churned_at timestamptz;

create index if not exists profiles_referral_code_idx on public.profiles (referral_code) where referral_code is not null;
create index if not exists profiles_referred_by_idx on public.profiles (referred_by) where referred_by is not null;

create table if not exists public.email_sends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  template text not null,
  sent_at timestamptz not null default now(),
  skip_reason text,
  metadata jsonb not null default '{}'
);

create index email_sends_user_template_idx on public.email_sends (user_id, template, sent_at desc);

create table if not exists public.usage_alert_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  threshold integer not null check (threshold in (50, 75, 90, 100)),
  channel text not null check (channel in ('email', 'in_app')),
  period_start timestamptz,
  sent_at timestamptz not null default now(),
  unique (user_id, threshold, channel, period_start)
);

create table if not exists public.public_stats (
  id integer primary key default 1 check (id = 1),
  total_calls bigint not null default 0,
  active_devs_30d integer not null default 0,
  by_operation jsonb not null default '{}',
  badge_impressions bigint not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.public_stats (id) values (1) on conflict (id) do nothing;

create table if not exists public.referral_events (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles (id) on delete cascade,
  referee_id uuid not null references public.profiles (id) on delete cascade,
  event_type text not null check (event_type in ('signup', 'activated', 'upgraded')),
  status text not null default 'pending' check (status in ('pending', 'escrow', 'granted', 'rejected')),
  credits_granted numeric(10, 3) not null default 0,
  created_at timestamptz not null default now(),
  granted_at timestamptz,
  unique (referrer_id, referee_id, event_type)
);

create table if not exists public.playground_results (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  tool text not null,
  mime text not null,
  storage_path text not null,
  user_id uuid references public.profiles (id) on delete set null,
  view_count integer not null default 0,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index playground_results_expires_idx on public.playground_results (expires_at);

alter table public.api_keys
  add column if not exists key_type text not null default 'secret' check (key_type in ('secret', 'publishable')),
  add column if not exists allowed_origins text[] not null default '{}';

alter table public.email_sends enable row level security;
alter table public.usage_alert_log enable row level security;
alter table public.referral_events enable row level security;
alter table public.playground_results enable row level security;

create policy "Users read own email sends"
  on public.email_sends for select to authenticated
  using (user_id = auth.uid());

create policy "Users read own usage alerts"
  on public.usage_alert_log for select to authenticated
  using (user_id = auth.uid());

create policy "Users read own referral events"
  on public.referral_events for select to authenticated
  using (referrer_id = auth.uid() or referee_id = auth.uid());

create policy "Public read playground results"
  on public.playground_results for select to anon, authenticated
  using (expires_at > now());

-- Generate referral code on profile insert
create or replace function public.assign_referral_code()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.referral_code is null then
    new.referral_code := 'FK-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_referral_code on public.profiles;
create trigger profiles_referral_code
  before insert on public.profiles
  for each row execute function public.assign_referral_code();

-- Increment public_stats on usage_events insert
create or replace function public.increment_public_stats()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.public_stats
  set
    total_calls = total_calls + 1,
    by_operation = jsonb_set(
      coalesce(by_operation, '{}'::jsonb),
      array[new.operation],
      to_jsonb(coalesce((by_operation->>new.operation)::bigint, 0) + 1)
    ),
    updated_at = now()
  where id = 1;
  return new;
end;
$$;

drop trigger if exists usage_events_public_stats on public.usage_events;
create trigger usage_events_public_stats
  after insert on public.usage_events
  for each row execute function public.increment_public_stats();
