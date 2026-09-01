-- Fix Supabase security advisor: rls_disabled_in_public (public_stats)
-- All reads/writes go through service_role (getPublicStats, incrementBadgeImpressions)
-- or the security definer trigger increment_public_stats on usage_events.

alter table public.public_stats enable row level security;

revoke all on table public.public_stats from public, anon, authenticated;
grant select, update on table public.public_stats to service_role;

-- Safety net: enable RLS on any other public tables that slipped through migrations.
do $$
declare
  r record;
begin
  for r in
    select c.relname as table_name
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and not c.relrowsecurity
  loop
    execute format('alter table public.%I enable row level security', r.table_name);
    raise notice 'Enabled RLS on public.%', r.table_name;
  end loop;
end $$;
