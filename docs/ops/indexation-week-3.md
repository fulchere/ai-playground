# Indexation week 3 - 2026-09-01

**Week of:** 2026-09-01  
**Domain age:** ~4 weeks  
**Prior:** [indexation-week-2.md](./indexation-week-2.md) (0 indexed, manual hub list)

---

## Track A - GSC Page Indexing report

| Field | Value | Source |
|-------|-------|--------|
| Indexed pages | **137** | GSC Page Indexing (2026-09-01) |
| Discovered — not indexed | **928** | Same |
| Crawled — not indexed | 2 | Same |
| Excluded by noindex | 2 | Same (matches ~10 DB noindex) |
| Page with redirect | 1 | Same |
| Raw index rate (indexed ÷ discovered) | **~13%** | 137 / 1,065 |

**Interpretation:** Healthy ramp for a new `.dev` domain. 928 "discovered" URLs are in Google's crawl queue, not a penalty. Only 2 "crawled — not indexed" — quality watch, not alarming.

## Track B - GSC impressions (pilot gate)

| Field | Value | Source |
|-------|-------|--------|
| Impression index rate | **3.8%** | `npm run cron:test -- pseo-gsc` 2026-09-01 |
| Pages with impressions (28d) | **38** | Same |
| Clicks / impressions (28d) | **0 / 163** | Same |
| Published (DB snapshot) | 1,000 | GSC report (may lag DB 1,411) |

**Note:** Pilot gate uses **impression index rate** (pages with ≥1 impression ÷ published), not Page Indexing "indexed" count. Track both metrics.

## Track C - URL Inspection

| Field | Value |
|-------|-------|
| Cron limit | 300/day → scaling to 1,200/day (engineering) |
| Priority cap | 50 priority URLs/day (engineering) |
| Corpus coverage | Check `gsc_url_inspections` count vs ~1,411 published |

```sql
-- Run in Supabase SQL editor
SELECT COUNT(*) AS inspected_total,
       COUNT(*) FILTER (WHERE verdict = 'PASS') AS pass_count,
       MAX(inspected_at) AS last_run
FROM gsc_url_inspections;
```

True index rate not meaningful until inspection coverage ≥10%.

## Per-template segment (fill from `/dashboard/pseo`)

| Template | Published | GSC index rate | Inspection PASS/total | Notes |
|----------|-----------|----------------|----------------------|-------|
| comparison | — | — | — | T0 commercial |
| best_api | — | — | — | T0 commercial |
| pdf | — | — | — | T0 commercial |
| alternative | — | — | — | T1 |
| integration | — | — | — | T1 |
| screenshot | — | — | — | T2 head only in sitemap |
| qr | — | — | — | T3 hold publish |

## Gate status

| Gate | Status |
|------|--------|
| <50% impression index | **Publish paused** (expected) |
| ≥70% prune prep | **Blocked** |
| ≥80% i18n | **Blocked** |
| Prune execute | **Do not run** |
| Corpus expansion | **Do not run** (frozen Sep 1) |
| Paid ads | **Do not run** |

## Manual hub indexing (GSC UI)

Request indexing via GSC → URL Inspection → Test Live URL → Request indexing (~10/day).

- [ ] `https://useforgekit.dev/`
- [ ] `https://useforgekit.dev/docs`
- [ ] `https://useforgekit.dev/comparisons`
- [ ] `https://useforgekit.dev/comparisons/puppeteer-vs-forgekit`
- [ ] `https://useforgekit.dev/pdf/html-to-pdf`
- [ ] `https://useforgekit.dev/screenshots/google-com`
- [ ] `https://useforgekit.dev/tools/screenshot`
- [ ] `https://useforgekit.dev/tools/og`
- [ ] `https://useforgekit.dev/alternatives`
- [ ] `https://useforgekit.dev/integrations`
- [ ] `https://useforgekit.dev/best-api`
- [ ] `https://useforgekit.dev/privacy`
- [ ] `https://useforgekit.dev/terms`
- [ ] `https://useforgekit.dev/workflows`
- [ ] `https://useforgekit.dev/openapi.json`

## URL triage (one per template)

Run: `npm run pseo:url-triage` (2026-09-01)

| Template | Sample URL | Verdict | Coverage | Diagnosis |
|----------|------------|---------|----------|-----------|
| comparison | puppeteer-vs-forgekit | PASS | Submitted and indexed | On track |
| best_api | screenshot/nodejs | NEUTRAL | Unknown to Google | Crawl queue — needs links |
| pdf | html-to-pdf | PASS | Submitted and indexed | On track |
| alternative | puppeteer | PASS | Submitted and indexed | On track |
| integration | nextjs | NEUTRAL | Unknown to Google | Crawl queue — needs links |
| screenshot | google-com | (see script output) | — | — |
| qr | event-ticket | (see script output) | — | — |
| workflow | screenshot-to-slack | (see script output) | — | — |

**Takeaway:** T0 commercial pages (comparison, pdf, alternative) are indexing. best-api and integration pages need more internal links (shipped in this PR).

## Engineering shipped (W3)

- Sitemap: commercial-first ordering, 500-URL shards, screenshots-head only (tail deferred)
- Internal linking: footer hubs, cross-category links, commercial links on home/docs
- Pilot gate: default cadence 30/day, frozen screenshot + qr publish
- URL Inspection: 1,200/day with priority cap
- GSC alert emails on regression
- Schema `@graph` on homepage; FAQ on tool pages
- Dashboard: live GSC pilot gate cadence

## Actions next week

- [ ] Complete hub indexing checklist above
- [ ] Fill per-template segment table from dashboard
- [ ] Re-run `npm run pseo:prune` dry-run for segment diagnosis
- [ ] Monitor discovered count — target decreasing week-over-week
- [ ] Prepare [indexation-week-4-decision.md](./indexation-week-4-decision.md) inputs
