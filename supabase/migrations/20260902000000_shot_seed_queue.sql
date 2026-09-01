-- Shot seed queue + canonical shot_assets for pSEO LCP captures

create type public.shot_seed_status as enum (
  'pending',
  'processing',
  'completed',
  'failed_transient',
  'failed_permanent',
  'paused'
);

create table if not exists public.shot_assets (
  slug text primary key,
  display_url text not null,
  thumb_url text,
  lqip text not null,
  content_hash text not null,
  r2_prefix text not null,
  source_url text not null,
  captured_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shot_assets_captured_at_idx
  on public.shot_assets (captured_at desc);

create table if not exists public.shot_seed_queue (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  target_url text not null,
  priority_score integer not null default 0,
  tier text not null default 'T0',
  status public.shot_seed_status not null default 'pending',
  attempts integer not null default 0,
  locked_at timestamptz,
  locked_by text,
  last_error text,
  scheduled_for timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (slug)
);

create index if not exists shot_seed_queue_status_scheduled_idx
  on public.shot_seed_queue (status, priority_score desc, scheduled_for)
  where status in ('pending', 'failed_transient');

create or replace function public.pseo_shot_seed_recover_stale_locks()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  recovered integer;
begin
  update public.shot_seed_queue
  set
    status = case
      when attempts >= 3 then 'failed_permanent'::public.shot_seed_status
      else 'failed_transient'::public.shot_seed_status
    end,
    locked_at = null,
    locked_by = null,
    scheduled_for = now() + interval '1 day' * least(attempts, 7)
  where status = 'processing'
    and locked_at < now() - interval '30 minutes';

  get diagnostics recovered = row_count;
  return recovered;
end;
$$;

create or replace function public.pseo_shot_seed_try_lock(p_key bigint default 867530901)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  return pg_try_advisory_lock(p_key);
end;
$$;

create or replace function public.pseo_shot_seed_release_lock(p_key bigint default 867530901)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  return pg_advisory_unlock(p_key);
end;
$$;

create or replace function public.pseo_shot_seed_due_batch(
  p_limit integer default 40,
  p_worker_id text default 'worker'
)
returns table (
  queue_id uuid,
  slug text,
  target_url text,
  tier text,
  attempts integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  rec record;
begin
  perform public.pseo_shot_seed_recover_stale_locks();

  for rec in
    select q.id, q.slug, q.target_url, q.tier, q.attempts
    from public.shot_seed_queue q
    where q.status in ('pending', 'failed_transient')
      and q.scheduled_for <= now()
    order by q.priority_score desc, q.scheduled_for asc, q.created_at asc
    limit greatest(p_limit, 0)
    for update of q skip locked
  loop
    update public.shot_seed_queue
    set
      status = 'processing',
      locked_at = now(),
      locked_by = p_worker_id,
      attempts = attempts + 1
    where id = rec.id;

    queue_id := rec.id;
    slug := rec.slug;
    target_url := rec.target_url;
    tier := rec.tier;
    attempts := rec.attempts + 1;
    return next;
  end loop;
end;
$$;

create or replace function public.pseo_shot_seed_mark_completed(
  p_queue_id uuid,
  p_content_hash text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.shot_seed_queue
  set
    status = 'completed',
    completed_at = now(),
    locked_at = null,
    locked_by = null,
    last_error = null
  where id = p_queue_id;
end;
$$;

create or replace function public.pseo_shot_seed_mark_failed(
  p_queue_id uuid,
  p_error text,
  p_permanent boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempts integer;
begin
  select attempts into v_attempts from public.shot_seed_queue where id = p_queue_id;

  update public.shot_seed_queue
  set
    status = case
      when p_permanent or v_attempts >= 3 then 'failed_permanent'::public.shot_seed_status
      else 'failed_transient'::public.shot_seed_status
    end,
    last_error = left(p_error, 2000),
    locked_at = null,
    locked_by = null,
    scheduled_for = case
      when p_permanent or v_attempts >= 3 then scheduled_for
      else now() + interval '1 day' * least(v_attempts, 7)
    end
  where id = p_queue_id;
end;
$$;

create or replace function public.pseo_shot_seed_queue_stats()
returns jsonb
language sql
security definer
stable
set search_path = public
as $$
  select jsonb_build_object(
    'pending', (
      select count(*)::integer from public.shot_seed_queue
      where status in ('pending', 'failed_transient')
    ),
    'processing', (
      select count(*)::integer from public.shot_seed_queue where status = 'processing'
    ),
    'completed', (
      select count(*)::integer from public.shot_seed_queue where status = 'completed'
    ),
    'failed', (
      select count(*)::integer from public.shot_seed_queue
      where status in ('failed_permanent', 'failed_transient')
    ),
    'assets_total', (select count(*)::integer from public.shot_assets),
    'stale_assets_90d', (
      select count(*)::integer from public.shot_assets
      where captured_at < now() - interval '90 days'
    ),
    'next_scheduled_for', (
      select min(scheduled_for) from public.shot_seed_queue
      where status in ('pending', 'failed_transient')
    )
  );
$$;

create or replace function public.pseo_shot_seed_enqueue(
  p_slug text,
  p_target_url text,
  p_priority_score integer default 0,
  p_tier text default 'T0'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.shot_seed_queue (slug, target_url, priority_score, tier)
  values (p_slug, p_target_url, p_priority_score, p_tier)
  on conflict (slug) do update
  set
    priority_score = greatest(shot_seed_queue.priority_score, excluded.priority_score),
    tier = excluded.tier,
    target_url = excluded.target_url,
    status = case
      when shot_seed_queue.status in ('completed', 'processing') then shot_seed_queue.status
      else 'pending'
    end,
    scheduled_for = least(shot_seed_queue.scheduled_for, now())
  returning id into v_id;
  return v_id;
end;
$$;

alter table public.shot_assets enable row level security;
alter table public.shot_seed_queue enable row level security;

revoke all on function public.pseo_shot_seed_recover_stale_locks() from public;
revoke all on function public.pseo_shot_seed_try_lock(bigint) from public;
revoke all on function public.pseo_shot_seed_release_lock(bigint) from public;
revoke all on function public.pseo_shot_seed_due_batch(integer, text) from public;
revoke all on function public.pseo_shot_seed_mark_completed(uuid, text) from public;
revoke all on function public.pseo_shot_seed_mark_failed(uuid, text, boolean) from public;
revoke all on function public.pseo_shot_seed_queue_stats() from public;
revoke all on function public.pseo_shot_seed_enqueue(text, text, integer, text) from public;

grant execute on function public.pseo_shot_seed_recover_stale_locks() to service_role;
grant execute on function public.pseo_shot_seed_try_lock(bigint) to service_role;
grant execute on function public.pseo_shot_seed_release_lock(bigint) to service_role;
grant execute on function public.pseo_shot_seed_due_batch(integer, text) to service_role;
grant execute on function public.pseo_shot_seed_mark_completed(uuid, text) to service_role;
grant execute on function public.pseo_shot_seed_mark_failed(uuid, text, boolean) to service_role;
grant execute on function public.pseo_shot_seed_queue_stats() to service_role;
grant execute on function public.pseo_shot_seed_enqueue(text, text, integer, text) to service_role;

-- render_jobs: r2_key + download metadata for presigned delivery
alter table public.render_jobs
  add column if not exists r2_key text,
  add column if not exists content_hash text,
  add column if not exists bytes bigint,
  add column if not exists user_id uuid;

create index if not exists render_jobs_user_id_idx
  on public.render_jobs (user_id)
  where user_id is not null;
