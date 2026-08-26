-- ForgeKit billing schema: subscriptions, usage tracking, API keys

create type public.subscription_tier as enum (
  'developer',
  'starter',
  'build',
  'scale'
);

create type public.billing_interval as enum ('monthly', 'annual');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  stripe_customer_id text unique,
  subscription_tier public.subscription_tier not null default 'developer',
  billing_interval public.billing_interval,
  stripe_subscription_id text unique,
  subscription_status text default 'inactive',
  included_credits integer not null default 250,
  credits_used_this_period numeric(12, 3) not null default 0,
  period_start timestamptz,
  period_end timestamptz,
  spending_cap_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null default 'Default',
  key_prefix text not null,
  key_hash text not null unique,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  api_key_id uuid references public.api_keys (id) on delete set null,
  operation text not null,
  credits numeric(10, 3) not null,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create index usage_events_user_created_idx on public.usage_events (user_id, created_at desc);
create index api_keys_user_idx on public.api_keys (user_id) where revoked_at is null;

alter table public.profiles enable row level security;
alter table public.api_keys enable row level security;
alter table public.usage_events enable row level security;

create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users manage own api keys"
  on public.api_keys for all
  using (auth.uid() = user_id);

create policy "Users read own usage"
  on public.usage_events for select
  using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
