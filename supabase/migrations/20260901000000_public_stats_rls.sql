-- Enable RLS on public_stats (service_role only; app reads/writes via createServiceClient)

alter table public.public_stats enable row level security;

revoke all on table public.public_stats from public;
revoke all on table public.public_stats from anon, authenticated;

grant select, insert, update, delete on table public.public_stats to service_role;
