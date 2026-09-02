# pSEO Screenshot API Benchmark Hub (Sep 2026)

**Shipped:** 2026-09-02  
**Backlog:** [discoverability-backlog.md](../todo/discoverability-backlog.md) Phase 3  
**Prior:** [pseo-benchmark-table-jsonld.md](./pseo-benchmark-table-jsonld.md)

## What shipped

| Item | Implementation |
|------|----------------|
| Hub page | `/benchmarks/screenshot-api` — live ForgeKit P50/P95 from `forgekit-latest.json` |
| Index redirect | `/benchmarks` → `/benchmarks/screenshot-api` |
| Methodology refresh | Breadcrumbs → hub; weekly auto-promote copy; honesty policy updated |
| Sitemap | `/benchmarks/screenshot-api` + `/benchmarks/methodology` in `STATIC_PATHS` |
| IndexNow | Hub path in `DEPLOY_INDEXNOW_PATHS` |
| Inbound link | `/comparisons` hub → benchmark hub |
| JSON-LD | WebPage + ForgeKit-only Dataset when measured |

## Verification

```bash
npm run build
# /benchmarks/screenshot-api static; /benchmarks redirects
npm run pseo:orphan-check
```

## Deferred

- Competitor provider adapters → two-sided hub table
- Corpus expansion to 10 URLs
- Show HN / Dev.to distribution (ops)
