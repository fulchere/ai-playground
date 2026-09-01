# pSEO publish queue (staged rollout)

**Shipped:** 2026-08-27  
**Playbook:** [Programmatic SEO](../playbooks/programmatic-seo-playbook.md) - staged indexation ramp

## What shipped

- **Schema + RPCs** - `publish_queue` worker columns (`status`, `attempts`, locks) plus `pseo_publish_due_batch` (SKIP LOCKED), `pseo_publish_queue_stats`, stale-lock recovery (`supabase/migrations/20260830000001_publish_queue_worker.sql`)
- **Staged seed** - `npm run pseo:seed -- --staged` sets non-hub pages to `draft`, retro-publishes top 140 densest pages, queues the rest at 50/day per template with `pilot-{date}-{template}-{nn}` batch IDs
- **Publish worker** - `GET /api/cron/pseo-publish` (daily 10:00 UTC) + `npm run pseo:publish -- --dry-run`; pilot-gate auto-pause (<50%), reduced cadence (50–70%), per-template exclusion (<60%)
- **IndexNow** - debounced ping (≤500 URLs) on each publish batch via `src/lib/pseo/indexnow.ts`
- **Discovery gating** - sitemap reads DB `published` URLs when Supabase configured; draft pages emit `noindex, follow` via `buildPseoMetadata`; internal links filter to published paths
- **Dashboard** - `/dashboard/pseo` publish queue panel + paused banner; prune candidate count (dry-run)
- **Prune tooling** - `npm run pseo:prune` outputs GSC-backed candidates (90d); execute blocked until indexation ≥70%

## Verification

```bash
npm run pseo:seed -- --staged --dry-run
npm run pseo:publish -- --dry-run
npm run pseo:prune
npm run typecheck && npm run build
```

After migration + staged seed against Supabase:

```sql
select status, count(*) from pages group by 1;
select status, count(*) from publish_queue group by 1;
select * from pseo_publish_queue_stats();
```

## Ops

- Weekly: `/dashboard/pseo` pilot gate review + `npm run pseo:gsc`
- Do **not** execute mass prune or expand screenshot corpus until indexation ≥70%
- Default seed (no `--staged`) unchanged for local dev / full publish

## Key files

| Area | Path |
|------|------|
| Migration | `supabase/migrations/20260830000001_publish_queue_worker.sql` |
| Staged seed | `src/lib/pseo/staged-seed.ts`, `scripts/pseo/seed-db.ts` |
| Worker | `src/lib/pseo/publish-worker.ts`, `src/app/api/cron/pseo-publish/route.ts` |
| Pilot gate | `src/lib/pseo/pilot-gate.ts` |
| Sitemap gating | `src/lib/pseo/sitemap.ts`, `src/lib/pseo/page-paths.ts` |
| Draft noindex | `src/lib/pseo/metadata.ts`, `src/lib/pseo/page-status.ts` |
| Prune dry-run | `src/lib/pseo/prune-candidates.ts`, `scripts/pseo/prune-pages.ts` |
