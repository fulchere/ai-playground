# pSEO indexation P0 sprint (Sep 2026)

**Shipped:** 2026-09-02  
**Plan:** [monetization-pseo-compounding-implementation.md](../todo/monetization-pseo-compounding-implementation.md) § P0  
**Prior:** [pseo-indexation-engineering.md](./pseo-indexation-engineering.md)

Engineering sprint for crawl-priority fixes while impression index rate was 3.8% (publish paused).

## What shipped

| Item | Implementation |
|------|----------------|
| Screenshot tail isolation | `getScreenshotHeadTargets()` / `getScreenshotHeadTargetsByCategory()`; category hubs capped at 30 head slugs |
| Real link graph CI | `scripts/pseo/orphan-check.ts` uses `buildIncomingLinkMap()`; `PSEO_CLI=1` bypass for `unstable_cache` |
| Link density audit | `npm run pseo:link-density` → `scripts/pseo/link-density-audit.ts` |
| Layout link counting | Footer hubs + `CommercialDiscoveryLinks` paths in `buildIncomingLinkMap()` |
| Sibling ring fix | `pickSiblings()` Jaccard + corpus-order ring (fixes PDF/integration tail orphans) |
| Inspection priority | `PRIORITY_TEMPLATES` + `best_api`, `pdf`, `integration` |
| Benchmark jitter halt | `refresh-benchmarks.mjs`, `refresh-jobs.mjs`, `pseo-refresh` cron no-op |
| Commercial discovery | 10 comparisons + 10 best-api + 6 integrations on `/` and `/docs` |
| Link density pass | Integration/best-api/comparison cross-links; `EDITORIAL_LINKS.best_api` |
| sameAs scaffold | `src/lib/seo/organization-same-as.ts` + `JsonLd` wiring (uncomment URLs when live) |

## Verification

```bash
npm run pseo:orphan-check    # T0 ≥3 inbound; non-frozen sitewide <5% orphans
npm run pseo:link-density    # T0 avg inbound, below3/below8 counts
npm run build
```

## Ops still open

- Weekly GSC review — [indexation-week-4.md](../ops/indexation-week-4.md)
- Manual hub indexing (GSC UI)
- Postman + GitHub org submissions — [directory-submissions-indexation.md](../ops/directory-submissions-indexation.md)
- W4 decision fill (2026-09-15)
