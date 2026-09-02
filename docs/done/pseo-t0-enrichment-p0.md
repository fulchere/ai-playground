# pSEO T0 leader enrichment + crawled-not-indexed alerts (Sep 2026)

**Shipped:** 2026-09-02  
**Plan:** [monetization-pseo-compounding-implementation.md](../todo/monetization-pseo-compounding-implementation.md) steps 0.19 + 0.21  
**Prior:** [pseo-indexation-p0-sprint.md](./pseo-indexation-p0-sprint.md)

## What shipped

| Item | Implementation |
|------|----------------|
| Crawled-not-indexed alert | `crawledNotIndexedAlert()` in `gsc-alerts.ts`; fires from `pseo-gsc` + `pseo-gsc-inspect` when >5% of ≥20 inspected URLs |
| Inspection summary | `crawledNotIndexedCount` / `crawledNotIndexedRate` on `GscInspectionSummary`; dashboard badge in `PseoGscPanels` |
| Page-level enrich CLI | `npm run pseo:enrich` → `scripts/pseo/enrich-top-pages.ts` + `src/lib/pseo/enrich-audit.ts` |
| Seed data points | `mapIntegrationPage`, `mapBestApiPage`, `mapWorkflowPage` emit 8 `PageDataPointRow` keys each |
| Leader content floor | FAQs + `lastVerified` on `/integrations/nextjs`, `/best-api/screenshot-api/nodejs`; workflow code + FAQ on `screenshot-to-slack` |
| Integration pilots | `integrationQuickStart` overrides: express, rails, laravel, aws-lambda, supabase, n8n, zapier |
| url-triage fix | best_api sample path → `/best-api/screenshot-api/nodejs` |

## Verification

```bash
npx tsx --test src/lib/alerts/gsc-alerts.test.ts   # 3 pass
npm run pseo:enrich                                 # leader audit JSON
npm run pseo:seed -- --dry-run                      # 1425 pages, 9656 data points (+24 workflows)
npm run pseo:orphan-check                           # PASSED
npm run build                                       # pass
```

**Enrich output (GSC unavailable, fallback leaders):** All 6 fallback leaders pass; PDF gap closed in follow-up (see PDF format enrichment section below).

## Ops

- Alert emails to `PSEO_OPS_EMAIL` when crawled-not-indexed rate exceeds 5% on inspected sample (min 20 URLs).
- Runbook in alert body: `npm run pseo:url-triage`, `npm run pseo:enrich`, check `/dashboard/pseo`.
- Full 100-integration enrich deferred to P3-0; this sprint ships leader floor + audit tooling only.

## PDF format enrichment (2026-09-02 follow-up)

All **10** `/pdf/*` spokes now emit 8 `page_data_points` keys via `mapPdfPage`, with format-specific `pdfCodeExample()`, 3 FAQs each in `pdf-formats.json`, and JSON-driven benchmarks on the page component.

### Verification

```bash
npm run pseo:seed -- --dry-run    # 9736 data points (+80 vs prior)
npm run pseo:enrich               # underEnriched: [] (includes /pdf/html-to-pdf)
npm run pseo:validate -- --slug pdf/html-to-pdf   # passed: true, dataPointCount: 8
npm run pseo:orphan-check         # PASSED
npm run build                     # pass
```

**Note:** Live `npm run pseo:seed` may fail until Supabase `page_template` enum includes `workflow` (pre-existing from workflow mapper work). Dry-run and static pages are unaffected.
