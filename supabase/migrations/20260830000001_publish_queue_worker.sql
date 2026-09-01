-- Publish queue worker: status tracking, SKIP LOCKED batch claim, dashboard stats

create type public.publish_queue_status as enum (
  'pending',
  'processing',
  'published',
  'failed',
  'paused'
);

alter table public.publish_queue
  add column if not exists status public.publish_queue_status not null default 'pending',
  add column if not exists attempts integer not null default 0,
  add column if not exists locked_at timestamptz,
  add column if not exists locked_by text,
  add column if not exists last_error text;

update public.publish_queue
set status = 'published'
where published_at is not null and status = 'pending';

create index if not exists publish_queue_status_scheduled_idx
  on public.publish_queue (status, scheduled_for)
  where published_at is null;

create index if not exists publish_queue_batch_idx
  on public.publish_queue (batch_id)
  where batch_id is not null;

create or replace function public.pseo_recover_stale_publish_locks()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  recovered integer;
begin
  update public.publish_queue
  set
    status = 'pending',
    locked_at = null,
    locked_by = null
  where status = 'processing'
    and locked_at < now() - interval '15 minutes';

  get diagnostics recovered = row_count;
  return recovered;
end;
$$;

create or replace function public.pseo_publish_due_batch(
  p_limit integer default 50,
  p_worker_id text default 'worker',
  p_excluded_templates text[] default '{}'
)
returns table (
  queue_id uuid,
  page_id uuid,
  page_slug text,
  page_path text,
  page_template text,
  batch_id text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  rec record;
begin
  perform public.pseo_recover_stale_publish_locks();

  for rec in
    select pq.id as queue_id, pq.page_id, pq.batch_id, p.slug, p.template, p.attributes
    from public.publish_queue pq
    inner join public.pages p on p.id = pq.page_id
    where pq.status = 'pending'
      and pq.published_at is null
      and pq.scheduled_for <= now()
      and p.status = 'draft'
      and not (p.template::text = any (p_excluded_templates))
    order by pq.scheduled_for asc, pq.created_at asc
    limit greatest(p_limit, 0)
    for update of pq skip locked
  loop
    update public.publish_queue
    set
      status = 'processing',
      locked_at = now(),
      locked_by = p_worker_id,
      attempts = attempts + 1
    where id = rec.queue_id;

    update public.pages
    set
      status = 'published',
      published_at = coalesce(published_at, now()),
      updated_at = now()
    where id = rec.page_id
      and status = 'draft';

    update public.publish_queue
    set
      status = 'published',
      published_at = now(),
      locked_at = null,
      locked_by = null,
      last_error = null
    where id = rec.queue_id;

    queue_id := rec.queue_id;
    page_id := rec.page_id;
    page_slug := rec.slug;
    page_path := coalesce(rec.attributes->>'path', '');
    page_template := rec.template::text;
    batch_id := rec.batch_id;
    return next;
  end loop;
end;
$$;

create or replace function public.pseo_publish_queue_stats()
returns jsonb
language sql
security definer
stable
set search_path = public
as $$
  select jsonb_build_object(
    'pending', (
      select count(*)::integer
      from public.publish_queue
      where status = 'pending' and published_at is null
    ),
    'processing', (
      select count(*)::integer
      from public.publish_queue
      where status = 'processing'
    ),
    'published_total', (
      select count(*)::integer
      from public.publish_queue
      where status = 'published'
    ),
    'published_this_week', (
      select count(*)::integer
      from public.publish_queue
      where status = 'published'
        and published_at >= date_trunc('week', now())
    ),
    'failed', (
      select count(*)::integer
      from public.publish_queue
      where status = 'failed'
    ),
    'paused', (
      select count(*)::integer
      from public.publish_queue
      where status = 'paused'
    ),
    'next_scheduled_for', (
      select min(scheduled_for)
      from public.publish_queue
      where status = 'pending' and published_at is null
    ),
    'batches', coalesce((
      select jsonb_agg(batch_row order by batch_row->>'batch_id')
      from (
        select jsonb_build_object(
          'batch_id', batch_id,
          'template', max(p.template::text),
          'pending', count(*) filter (where pq.status = 'pending'),
          'published', count(*) filter (where pq.status = 'published'),
          'paused', count(*) filter (where pq.status = 'paused'),
          'next_scheduled_for', min(pq.scheduled_for) filter (where pq.status = 'pending')
        ) as batch_row
        from public.publish_queue pq
        inner join public.pages p on p.id = pq.page_id
        where pq.batch_id is not null
        group by pq.batch_id
      ) sub
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.pseo_recover_stale_publish_locks() from public;
revoke all on function public.pseo_publish_due_batch(integer, text, text[]) from public;
revoke all on function public.pseo_publish_queue_stats() from public;

grant execute on function public.pseo_recover_stale_publish_locks() to service_role;
grant execute on function public.pseo_publish_due_batch(integer, text, text[]) to service_role;
grant execute on function public.pseo_publish_queue_stats() to service_role;
