-- Signup trust: block throwaway GitHub accounts from free credits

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

alter table public.signup_trust_checks enable row level security;

-- New signups start with 0 credits; granted after trust check in auth callback
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, included_credits, trust_status)
  values (new.id, new.email, 0, 'pending');
  return new;
end;
$$;

-- Existing users keep credits and are marked trusted
update public.profiles
set trust_status = 'trusted'
where trust_status = 'pending'
  and created_at < now();
