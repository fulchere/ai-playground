# pSEO - Operations & Phase 2

**Playbook:** [Programmatic SEO](../playbooks/programmatic-seo-playbook.md) - Parts 3, 7–9, Phase 4  
**Indexation ops:** [P0 playbook](./monetization-pseo-compounding-implementation.md#p0-refinement-indexation-ops-playbook) · [indexation-week-3.md](../ops/indexation-week-3.md) · [indexation-gates.md](../ops/indexation-gates.md)

## P0 - Indexation ramp (Sep 2026)

**Status:** 137 indexed / 928 discovered-not-indexed; **3.8%** impression index rate. Publish **paused** (<50% gate).

### Engineering shipped (2026-09-01)

**Done record:** [pseo-indexation-engineering.md](../done/pseo-indexation-engineering.md)

- [x] Commercial-first sitemap (`commercial` shard, 500-URL cap, `screenshots-head` only — tail deferred)
- [x] Sitemap index order: commercial → comparisons → best-api → pdf → … → qr
- [x] Internal linking: `CommercialDiscoveryLinks` on `/` + `/docs`; cross-category links all templates; footer `/alternatives` + `/workflows`
- [x] Pilot gate: screenshot + qr publish frozen; normal cadence **30/day** (reduced 25/day at 50–70%)
- [x] Dashboard live GSC cadence via `getLivePublishCadence()`
- [x] URL Inspection cron **1,200/day** with priority cap 50/day; PASS/inspected + PASS/published metrics
- [x] GSC ops alerts (`PSEO_OPS_EMAIL`, default AgentMail inbox) — includes crawled-not-indexed when >5% inspected
- [x] CLI: `npm run pseo:url-triage`, `npm run pseo:weekly-log`
- [x] Schema `@graph` (Organization + SoftwareApplication) on homepage; FAQPage on tool pages
- [x] `/results/[slug]` noindex; quality gate sibling overlap **60%** (was 85%)
- [x] Redirect `/sitemap-screenshots.xml` → `screenshots-head`

### Engineering shipped (2026-09-02)

**Done record:** [pseo-indexation-p0-sprint.md](../done/pseo-indexation-p0-sprint.md)

- [x] Screenshot tail isolation — `getScreenshotHeadTargets()`; category hubs capped at 30 head slugs
- [x] Real link graph CI — `scripts/pseo/orphan-check.ts` + `npm run pseo:link-density`
- [x] `buildIncomingLinkMap()` counts footer + `CommercialDiscoveryLinks` paths
- [x] `pickSiblings()` Jaccard + corpus-order ring (PDF/integration tail orphans)
- [x] URL Inspection priority: `best_api`, `pdf`, `integration` in `PRIORITY_TEMPLATES`
- [x] Benchmark jitter halted — **Phase 0** [pseo-benchmark-phase0.md](../done/pseo-benchmark-phase0.md); **Phase 1 CI** [pseo-benchmark-ci-phase1.md](../done/pseo-benchmark-ci-phase1.md); **zero-touch promote** [pseo-benchmark-zero-touch.md](../done/pseo-benchmark-zero-touch.md); **BenchmarkTable + Dataset JSON-LD** [pseo-benchmark-table-jsonld.md](../done/pseo-benchmark-table-jsonld.md); **corpus v1 (10 URLs)** [pseo-benchmark-corpus-v1.md](../done/pseo-benchmark-corpus-v1.md); **ScreenshotOne adapter** [pseo-benchmark-screenshotone-adapter.md](../done/pseo-benchmark-screenshotone-adapter.md)
- [x] Commercial discovery expansion — 10 comparisons + 10 best-api + 6 integrations on `/` + `/docs`
- [x] Link density pass — cross-links, `EDITORIAL_LINKS.best_api`, integration sibling bumps
- [x] `sameAs` scaffold — `organization-same-as.ts` wired to `JsonLd` (uncomment URLs when directories live)

### Engineering shipped (2026-09-02, enrichment)

**Done record:** [pseo-t0-enrichment-p0.md](../done/pseo-t0-enrichment-p0.md)

- [x] Crawled-not-indexed alert (>5% of inspected, min 20 URLs) — `crawledNotIndexedAlert` + dashboard badge
- [x] `pseo:enrich` page-level leader audit (`enrich-audit.ts`) with GSC impression ranking
- [x] Seed data points for integration, best_api, workflow templates (8 keys each)
- [x] Leader content floor: nextjs integration + screenshot-api/nodejs best-api FAQs; workflow code examples
- [x] url-triage best_api path fix (`/best-api/screenshot-api/nodejs`)

### Ops (ongoing)

- [x] Weekly GSC review + [indexation-week-4.md](../ops/indexation-week-4.md) mid-week fill (2026-09-04 / W36) — decision still due 2026-09-15
- [ ] Manual hub indexing (15 URLs, GSC UI ~10/day) — next batch recorded in week-4 (hubs + `/integrations/nextjs`)
- [ ] Re-submit `sitemap.xml` in GSC after deploy
- [ ] Directory authority: Postman, APIs.guru, StackShare, Crunchbase — [directory-submissions-indexation.md](../ops/directory-submissions-indexation.md)
- [ ] Week 4 decision: [indexation-week-4-decision.md](../ops/indexation-week-4-decision.md)
- [ ] Do **not** execute prune, expand corpus, or run paid until gates pass

## P1 - Monitoring & pilot gate

- [x] Set `GOOGLE_SERVICE_ACCOUNT_JSON` + add service account to GSC (local + Vercel via `npm run pseo:setup-vercel-env`)
- [x] Run pilot gate (`npm run pseo:gsc` / `pilot-gate.mjs`) against real GSC data
- [x] Schedule `pseo:gsc` + `pseo-gsc-inspect` crons — [vercel.json](../../vercel.json)
- [x] IndexNow production key + publish-batch ping — `INDEXNOW_KEY` + rewrite to `/api/indexnow-key`
- [x] Add `pseo:gsc` to weekly CI regression check — [pseo-gsc-weekly.yml](../../.github/workflows/pseo-gsc-weekly.yml), `npm run pseo:gsc-regression`
- [x] Bing Webmaster Tools + IndexNow — site verified via GSC import, sitemap submitted, pings return 200 ([bing-webmaster-indexnow-checklist.md](../ops/bing-webmaster-indexnow-checklist.md), [indexnow-deploy-integration.md](../done/indexnow-deploy-integration.md))

## P1 - Content freshness

- [x] Cron for `pseo:refresh-benchmarks` (comparison feature matrices, pricing) - GitHub Actions monthly + Vercel `/api/cron/pseo-refresh`
- [x] Cron for screenshot data-point refresh — weekly job retained; **jitter disabled** (P0)
- [x] Halt benchmark/screenshot jitter (P0) — scripts no-op / `lastVerified` only; real CI in P3-E
- [x] Shot capture seeding pipeline - [pseo-shot-seeding.md](../done/pseo-shot-seeding.md); cron `/api/cron/pseo-shot-seed`
- [x] `publish_queue` batch cadence for staged rollouts - see [pseo-publish-queue.md](../done/pseo-publish-queue.md)
- [ ] Quarterly `pseo:prune` sprint (bottom 20% performers) - dry-run only until pilot gate ≥70%

## P2 - Enrichment & quality

- [x] `pseo:enrich` page-level leader audit (GSC impression ranking + fallback paths)
- [x] Enable quality-based `noindex` in seed (overlap heuristics; threshold tightened to 60% Sep 2026)
- [x] Live screenshot previews on page - `ScreenshotPreview` on `/screenshots/[site]`
- [x] A/B CTAs (`ComparisonCta` on comparison pages) in production
- [x] Enrich T0 leader floor (nextjs integration, screenshot-api/nodejs best-api, screenshot-to-slack workflow) — full 100-integration enrich in P3-0
- [ ] i18n eval pass (`pseo:i18n-eval`) before locale expansion — gate ≥80%
- [x] Organization schema `sameAs[]` scaffold — `organization-same-as.ts` + `JsonLd`; uncomment URLs when Postman/GitHub/Crunchbase live
- [x] Deploy hook IndexNow on Vercel deploy — GHA `repository_dispatch` → `/api/cron/pseo-indexnow` ([indexnow-deploy.md](../ops/indexnow-deploy.md))
- [x] Wire orphan-check to real `buildIncomingLinkMap()` — [pseo-indexation-p0-sprint.md](../done/pseo-indexation-p0-sprint.md)

## P2 - Architecture (optional)

Deferred intentionally to avoid breaking static build:

- [ ] `generateStaticParams` / sitemap reads from Supabase at build time
- [ ] Page components fetch from DB instead of JSON imports
- [ ] Single canonical source (DB exports JSON for build, or JSON deprecated)

## P3 - Scale & links

**FROZEN (2026-09-01):** Do not expand corpus until GSC impression indexation ≥50%. Screenshot tail excluded from sitemap until head ≥60%.

- [x] High-intent retrofit (FAQPage schema, API-first templates, corpus freeze) — [done record](../done/pseo-platform-and-seed.md#high-intent-retrofit-2026-09-01)
- [ ] ~~Expand screenshot corpus beyond 1,000 targets~~ frozen
- [ ] ~~Screenshot tail in sitemap~~ deferred until head ≥60% indexed
- [ ] PR / hub backlink campaign (`scripts/pseo/hub-backlinks.mjs`)
- [ ] Workflow template pages at scale (`/workflows/[slug]` expansion)

## References

- Seed: `npm run pseo:seed`
- GSC CLI: `npm run pseo:gsc`
- GSC regression: `npm run pseo:gsc-regression` (`--require-live` in weekly GHA)
- Benchmark guard: `npm run pseo:refresh-benchmarks` · methodology: `/benchmarks/methodology`
- Benchmark matrix: `npm run pseo:bench-matrix` · promote: `npm run pseo:promote-benchmarks` · weekly CI: `.github/workflows/benchmark-ci.yml` · ScreenshotOne: set `SCREENSHOTONE_ACCESS_KEY`
- URL triage: `npm run pseo:url-triage` (use `NODE_ENV=development` if GSC creds are a file path)
- Link density: `npm run pseo:link-density`
- Orphan check: `npm run pseo:orphan-check`
- Enrich leaders: `npm run pseo:enrich`
- Weekly log: `npm run pseo:weekly-log`
- Vercel env sync: `npm run pseo:setup-vercel-env`
- Done: [pSEO platform & seed](../done/pseo-platform-and-seed.md), [pSEO monitoring](../done/pseo-monitoring-and-crons.md), [pSEO publish queue](../done/pseo-publish-queue.md)
