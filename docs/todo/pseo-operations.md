# pSEO - Operations & Phase 2

**Playbook:** [Programmatic SEO](../playbooks/programmatic-seo-playbook.md) - Parts 3, 7–9, Phase 4

## P1 - Monitoring & pilot gate

- [x] Set `GOOGLE_SERVICE_ACCOUNT_JSON` + add service account to GSC (local + Vercel via `npm run pseo:setup-vercel-env`)
- [x] Run pilot gate (`npm run pseo:gsc` / `pilot-gate.mjs`) against real GSC data - **0% indexation expected until crawl ramp**
- [x] Schedule `pseo:gsc` in CI or cron (weekly) - `GET /api/cron/pseo-gsc` in [vercel.json](../../vercel.json)
- [x] IndexNow production key + post-deploy ping workflow - `INDEXNOW_KEY` + rewrite to `/api/indexnow-key`

## P1 - Content freshness

- [x] Cron for `pseo:refresh-benchmarks` (comparison feature matrices, pricing) - GitHub Actions monthly + Vercel `/api/cron/pseo-refresh` for DB benchmarks
- [x] Cron for screenshot data-point refresh (load times, mobile scores) - GitHub Actions weekly (`pseo:refresh-jobs`)
- [x] Shot capture seeding pipeline - [pseo-shot-seeding.md](../done/pseo-shot-seeding.md); cron `/api/cron/pseo-shot-seed`
- [x] `publish_queue` batch cadence for staged rollouts - see [pseo-publish-queue.md](../done/pseo-publish-queue.md)
- [ ] Quarterly `pseo:prune` sprint (bottom 20% performers) - dry-run tooling shipped; execute after pilot gate ≥70%

## P2 - Enrichment & quality

- [x] `pseo:enrich` for top pages (GSC impression ranking when configured)
- [x] Enable quality-based `noindex` in seed (overlap heuristics in `seed-mappers.ts` for screenshot, qr, integration, best_api)
- [x] Live screenshot previews on page - `ScreenshotPreview` on `/screenshots/[site]`
- [x] A/B CTAs (`ComparisonCta` on comparison pages) in production
- [ ] i18n eval pass (`pseo:i18n-eval`) before locale expansion

## P2 - Architecture (optional)

Deferred intentionally to avoid breaking static build:

- [ ] `generateStaticParams` / sitemap reads from Supabase at build time
- [ ] Page components fetch from DB instead of JSON imports
- [ ] Single canonical source (DB exports JSON for build, or JSON deprecated)

## P3 - Scale & links

**FROZEN (2026-09-01):** Do not expand corpus until GSC indexation ≥50%. Focus retrofit on comparisons, alternatives, and best-api hubs only.

- [x] High-intent retrofit (FAQPage schema, API-first templates, corpus freeze) — [done record](../done/pseo-platform-and-seed.md#high-intent-retrofit-2026-09-01)
- [ ] ~~Expand screenshot corpus beyond 1,000 targets~~ frozen
- [ ] PR / hub backlink campaign (`scripts/pseo/hub-backlinks.mjs`)
- [ ] Workflow template pages at scale (`/workflows/[slug]` expansion)

## References

- Seed: `npm run pseo:seed`
- GSC CLI: `npm run pseo:gsc`
- Vercel env sync: `npm run pseo:setup-vercel-env`
- Done record: [pSEO platform & seed](../done/pseo-platform-and-seed.md), [pSEO monitoring](../done/pseo-monitoring-and-crons.md), [GTM / pSEO retrofit](../done/pseo-platform-and-seed.md#high-intent-retrofit-2026-09-01)
