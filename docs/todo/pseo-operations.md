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
- [x] GSC ops alerts (`PSEO_OPS_EMAIL`, default AgentMail inbox)
- [x] CLI: `npm run pseo:url-triage`, `npm run pseo:weekly-log`
- [x] Schema `@graph` (Organization + SoftwareApplication) on homepage; FAQPage on tool pages
- [x] `/results/[slug]` noindex; quality gate sibling overlap **60%** (was 85%)
- [x] Redirect `/sitemap-screenshots.xml` → `screenshots-head`

### Ops (ongoing)

- [ ] Weekly GSC review + [indexation-week-N.md](../ops/indexation-week-3.md) log
- [ ] Manual hub indexing (15 URLs, GSC UI ~10/day) — checklist in week-3
- [ ] Re-submit `sitemap.xml` in GSC after deploy
- [ ] Directory authority: Postman, APIs.guru, StackShare, Crunchbase — [directory-submissions-indexation.md](../ops/directory-submissions-indexation.md)
- [ ] Week 4 decision: [indexation-week-4-decision.md](../ops/indexation-week-4-decision.md)
- [ ] Do **not** execute prune, expand corpus, or run paid until gates pass

## P1 - Monitoring & pilot gate

- [x] Set `GOOGLE_SERVICE_ACCOUNT_JSON` + add service account to GSC (local + Vercel via `npm run pseo:setup-vercel-env`)
- [x] Run pilot gate (`npm run pseo:gsc` / `pilot-gate.mjs`) against real GSC data
- [x] Schedule `pseo:gsc` + `pseo-gsc-inspect` crons — [vercel.json](../../vercel.json)
- [x] IndexNow production key + publish-batch ping — `INDEXNOW_KEY` + rewrite to `/api/indexnow-key`
- [ ] Add `pseo:gsc` to weekly CI regression check (optional)
- [x] Bing Webmaster Tools + IndexNow — site verified via GSC import, sitemap submitted, pings return 200 ([bing-webmaster-indexnow-checklist.md](../ops/bing-webmaster-indexnow-checklist.md), [indexnow-deploy-integration.md](../done/indexnow-deploy-integration.md))

## P1 - Content freshness

- [x] Cron for `pseo:refresh-benchmarks` (comparison feature matrices, pricing) - GitHub Actions monthly + Vercel `/api/cron/pseo-refresh`
- [x] Cron for screenshot data-point refresh (load times, mobile scores) - GitHub Actions weekly (`pseo:refresh-jobs`)
- [x] Shot capture seeding pipeline - [pseo-shot-seeding.md](../done/pseo-shot-seeding.md); cron `/api/cron/pseo-shot-seed`
- [x] `publish_queue` batch cadence for staged rollouts - see [pseo-publish-queue.md](../done/pseo-publish-queue.md)
- [ ] Quarterly `pseo:prune` sprint (bottom 20% performers) - dry-run only until pilot gate ≥70%

## P2 - Enrichment & quality

- [x] `pseo:enrich` for top pages (GSC impression ranking when configured)
- [x] Enable quality-based `noindex` in seed (overlap heuristics; threshold tightened to 60% Sep 2026)
- [x] Live screenshot previews on page - `ScreenshotPreview` on `/screenshots/[site]`
- [x] A/B CTAs (`ComparisonCta` on comparison pages) in production
- [ ] Enrich best-api + integration templates (triage: still "unknown to Google")
- [ ] i18n eval pass (`pseo:i18n-eval`) before locale expansion — gate ≥80%
- [ ] Organization schema `sameAs[]` after directory URLs live
- [x] Deploy hook IndexNow on Vercel deploy — GHA `repository_dispatch` → `/api/cron/pseo-indexnow` ([indexnow-deploy.md](../ops/indexnow-deploy.md))
- [ ] Wire orphan-check to real `buildIncomingLinkMap()` (CI still simulates rings)

## P2 - Architecture (optional)

Deferred intentionally to avoid breaking static build:

- [ ] `generateStaticParams` / sitemap reads from Supabase at build time
- [ ] Page components fetch from DB instead of JSON imports
- [ ] Single canonical source (DB exports JSON for build, or JSON deprecated)

## P3 - Scale & links

**FROZEN (2026-09-01):** Do not expand corpus until GSC impression indexation ≥50%. Screenshot tail excluded from sitemap until head ≥60%.

- [x] High-intent retrofit (FAQPage schema, API-first templates, corpus freeze) — [done record](../done/pseo-platform-and-seed.md#high-intent-retrofit-2026-09-01)
- [x] Indexation engineering pass (sitemap, links, pilot gate, alerts) — Sep 2026
- [ ] ~~Expand screenshot corpus beyond 1,000 targets~~ frozen
- [ ] ~~Screenshot tail in sitemap~~ deferred until head ≥60% indexed
- [ ] PR / hub backlink campaign (`scripts/pseo/hub-backlinks.mjs`)
- [ ] Workflow template pages at scale (`/workflows/[slug]` expansion)

## References

- Seed: `npm run pseo:seed`
- GSC CLI: `npm run pseo:gsc`
- URL triage: `npm run pseo:url-triage`
- Weekly log: `npm run pseo:weekly-log`
- Vercel env sync: `npm run pseo:setup-vercel-env`
- Done: [pSEO platform & seed](../done/pseo-platform-and-seed.md), [pSEO monitoring](../done/pseo-monitoring-and-crons.md), [pSEO publish queue](../done/pseo-publish-queue.md)
