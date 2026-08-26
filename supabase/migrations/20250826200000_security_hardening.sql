-- Security hardening applied to remote (sync local migration history)

-- Billing: explicit role targets + WITH CHECK on updates
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users manage own api keys" on public.api_keys;
drop policy if exists "Users read own usage" on public.usage_events;

create policy "Users read own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users manage own api keys"
  on public.api_keys for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users read own usage"
  on public.usage_events for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke execute on function public.handle_new_user() from public;
revoke execute on function public.handle_new_user() from anon, authenticated;

-- pSEO: explicit anon/authenticated on public read policies
drop policy if exists "Public read published pages" on public.pages;
drop policy if exists "Public read page data points" on public.page_data_points;
drop policy if exists "Public read page links" on public.page_links;
drop policy if exists "Public read competitors" on public.competitors;

create policy "Public read published pages"
  on public.pages for select
  to anon, authenticated
  using (status = 'published');

create policy "Public read page data points"
  on public.page_data_points for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.pages p
      where p.id = page_id and p.status = 'published'
    )
  );

create policy "Public read page links"
  on public.page_links for select
  to anon, authenticated
  using (true);

create policy "Public read competitors"
  on public.competitors for select
  to anon, authenticated
  using (true);

alter table public.publish_queue enable row level security;
revoke all on table public.publish_queue from anon, authenticated;
