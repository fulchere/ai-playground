# pSEO shot seeding pipeline

**Shipped:** 2026-09-02  
**Backlog:** [performance-and-assets.md](../done/performance-and-assets.md)

## Architecture

Supabase `shot_seed_queue` + Vercel cron (`/api/cron/pseo-shot-seed`) → Browserless → `processScreenshotCapture` → R2 → `shot_assets` table → `npm run pseo:export-shot-assets` → `shot-assets.ts`.

## What shipped

- Migration `20260902000000_shot_seed_queue.sql` (`shot_assets`, `shot_seed_queue`, RPCs, advisory lock)
- `src/lib/pseo/shot-seed-worker.ts` with plan-scaled concurrency + per-host cap
- `scripts/pseo/enqueue-shot-seed.mjs` (T0 pilot ~30 slugs)
- `scripts/pseo/export-shot-assets.mjs` (codegen + manifest)
- Publish hook: screenshot slugs enqueued on `pseo_publish_due_batch`
- Dashboard `PseoShotSeedPanel` on `/dashboard/pseo`
- GHA `pseo-seed-shots.yml` (workflow_dispatch backfill)
- Phase 5: `enqueue-shot-bulk.mjs`, `enqueue-shot-refresh.mjs` (T4 stale refresh)

## Rollout tiers

| Tier | Trigger | Action |
|------|---------|--------|
| T0 | Manual | `npm run pseo:enqueue-shot-seed -- --tier T0` |
| T1 | Publish cron | Auto-enqueue on screenshot publish |
| T2–T3 | Indexation ≥50% / ≥70% | `PSEO_INDEX_RATE=0.7 npm run pseo:enqueue-shot-bulk` |
| T4 | Quarterly | `npm run pseo:enqueue-shot-refresh -- --days 90` |

## Verification

```bash
npm run pseo:enqueue-shot-seed -- --tier T0
# After cron runs:
npm run pseo:export-shot-assets
npm run pseo:shot-byte-budget
```
