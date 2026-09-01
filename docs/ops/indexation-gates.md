# Indexation gates (active holds)

**Status:** ACTIVE as of 2026-09-01  
**Context:** 137 indexed / 928 discovered-not-indexed (~13%)

---

## Holds in effect

| Action | Gate | Current | Status |
|--------|------|---------|--------|
| Paid Google Search | ≥50% impression index rate | ~13% raw indexed | **BLOCKED** |
| Corpus expansion | ≥50% impression index rate | — | **BLOCKED** |
| Prune execute (`pseo:prune` apply) | ≥70% impression index rate | — | **BLOCKED** |
| i18n eval | ≥80% impression index rate | — | **BLOCKED** |
| G2 paid tiers | ≥70% + 20 reviews | — | **BLOCKED** |
| Screenshot tail sitemap | Head segment ≥60% indexed | — | **BLOCKED** |
| QR bulk publish | T0+T1 templates ≥60% | — | **BLOCKED** |

## Allowed now

- Weekly GSC review + URL Inspection rotation
- Manual hub indexing (GSC UI, ~10/day)
- Commercial template enrichment (`pseo:enrich` on T0 leaders)
- Directory submissions (authority building)
- Engineering indexation fixes (sitemap, links, schema)
- Prune **dry-run** only (`npm run pseo:prune`)

## Pilot gate automation

[`src/lib/pseo/pilot-gate.ts`](../../src/lib/pseo/pilot-gate.ts):

| Rate | Publish behavior |
|------|------------------|
| <50% | Paused (`batchLimit: 0`) |
| 50–70% | 25/day |
| ≥70% | 30/day (normal) |

Frozen templates (always excluded): `screenshot`, `qr` until gates pass.

## Review cadence

- **Weekly:** Monday GSC Page Indexing + `/dashboard/pseo`
- **Week 4:** [indexation-week-4-decision.md](./indexation-week-4-decision.md)
- **Week 8:** [indexation-week-8-decision.md](./indexation-week-8-decision.md) (create when W4 passes)
