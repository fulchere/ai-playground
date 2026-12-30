-- Merge Supabase auth.users + auth.identities (staged in schema
-- auth_import by db/import-supabase-dump.sh) into public.users,
-- preserving UUIDs so profiles / api_keys / Stripe metadata keep linking.
-- Run on the Studio against the migrated ai_playground database.

insert into public.users (id, email, github_id, github_username, signup_provider, email_verified, created_at, updated_at, last_sign_in_at)
select
  au.id,
  au.email,
  ai.provider_id,
  coalesce(
    ai.identity_data ->> 'user_name',
    ai.identity_data ->> 'preferred_username',
    ai.identity_data ->> 'login'
  ),
  case when ai.provider = 'github' then 'github' else 'email' end,
  au.email_confirmed_at is not null or coalesce((ai.identity_data ->> 'email_verified')::boolean, false),
  au.created_at,
  coalesce(au.updated_at, au.created_at),
  au.last_sign_in_at
from auth_import.users au
left join auth_import.identities ai
  on ai.user_id = au.id
order by au.created_at
on conflict (id) do update set
  email = coalesce(excluded.email, public.users.email),
  github_id = coalesce(excluded.github_id, public.users.github_id),
  github_username = coalesce(excluded.github_username, public.users.github_username),
  signup_provider = excluded.signup_provider,
  email_verified = public.users.email_verified or excluded.email_verified,
  updated_at = excluded.updated_at,
  last_sign_in_at = coalesce(excluded.last_sign_in_at, public.users.last_sign_in_at);

-- Backfill profiles.email from users where the profile row lacks it.
update public.profiles p
set email = u.email, updated_at = now()
from public.users u
where u.id = p.id and p.email is null and u.email is not null;

drop schema if exists auth_import cascade;
