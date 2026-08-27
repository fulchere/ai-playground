-- Admin role on profiles (ops dashboards: /dashboard/pseo, /dashboard/growth)

alter table public.profiles
  add column if not exists is_admin boolean not null default false;

create index if not exists profiles_is_admin_idx on public.profiles (is_admin) where is_admin = true;

-- Prevent authenticated users from self-granting admin via profile update
create or replace function public.protect_is_admin_column()
returns trigger
language plpgsql
as $$
begin
  if new.is_admin is distinct from old.is_admin then
    if auth.uid() is not null and auth.uid() = old.id then
      new.is_admin := old.is_admin;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profiles_is_admin on public.profiles;
create trigger protect_profiles_is_admin
  before update on public.profiles
  for each row execute function public.protect_is_admin_column();

-- Bootstrap: grant admin to owner account (GitHub OAuth email may differ — also set via ADMIN_EMAILS on login)
update public.profiles
set is_admin = true
where lower(email) = lower('fulchere@msu.edu');
