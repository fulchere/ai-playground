# Indexation week 1 - 2026-08-27

Baseline after full corpus accelerate. Crons: `pseo-gsc-inspect` 07:00 UTC, `pseo-gsc` 08:00 UTC.

## Track A - GSC impressions

| Field | Value | Source |
|-------|-------|--------|
| `index_rate` | 0.00% | `gsc_daily_snapshots` 2026-08-27 |
| `pages_in_search` | 0 | Same snapshot |
| `published_count` (snapshot) | 1,000 | Snapshot (may lag DB) |
| `published_count` (DB) | 1,411 | `pages` where `status='published'` |
| `noindex` | 10 | `pages` where `status='noindex'` |

**Note:** GSC not configured locally (`npm run pseo:gsc` → `configured: false`). Production crons populate `gsc_daily_snapshots`. Zero impressions expected in first 2–4 weeks post bulk publish.

**Publish cadence:** Awaiting GSC data - `decidePublishCadence(null)` → 50/day default when GSC unavailable.

## Track B - URL Inspection

| Field | Value |
|-------|-------|
| URLs inspected (total) | 7 |
| Inspected in last 30 days | 7 |
| Corpus coverage | ~0.5% (7 / 1,411) |

Rotation at 300/day will reach full corpus in ~5 days. True index rate not meaningful until coverage ≥10%.

## Gate status

| Gate | Status |
|------|--------|
| <50% pause | N/A - awaiting GSC impressions |
| ≥70% prune prep | **Blocked** |
| ≥80% i18n | **Blocked** |
| Prune execute | **Do not run** |
| Corpus expansion | **Do not run** |

## Actions this week

- [x] Baseline log created
- [x] Engineering: discoverability Phase 0 shipped (well-known URIs, Bazaar code, privacy, robots) - see [discoverability-phase0.md](../done/discoverability-phase0.md)
- [ ] Monitor `/dashboard/pseo` next Monday
- [ ] Re-run when GSC shows first impressions (week 2–3)

## Prune dry-run

Deferred until `index_rate` data available (week 2+).
