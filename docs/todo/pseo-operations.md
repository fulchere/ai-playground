# pSEO — Operations & Phase 2

**Playbook:** [Programmatic SEO](../playbooks/programmatic-seo-playbook.md) — Parts 3, 7–9, Phase 4

## P1 — Monitoring & pilot gate

- [ ] Set `GOOGLE_SERVICE_ACCOUNT_JSON` + add service account to GSC (code wired at `/dashboard/pseo`)
- [ ] Run pilot gate (`npm run pseo:gsc` / `pilot-gate.mjs`) against real GSC data (≥70% indexation target)
- [ ] Schedule `pseo:gsc` in CI or cron (weekly)
- [ ] IndexNow production key + post-deploy ping workflow

## P1 — Content freshness

- [ ] Cron for `pseo:refresh-benchmarks` (comparison feature matrices, pricing)
- [ ] Cron for screenshot data-point refresh (load times, mobile scores)
- [ ] `publish_queue` batch cadence for staged rollouts
- [ ] Quarterly `pseo:prune` sprint (bottom 20% performers)

## P2 — Enrichment & quality

- [ ] `pseo:enrich` for top pages (LLM-assisted unique copy where overlap flagged)
- [ ] Enable quality-based `noindex` in seed (currently all 1,421 published; overlap heuristics exist in `seed-mappers.ts`)
- [ ] Live screenshot previews on page (currently metadata-only from JSON)
- [ ] A/B CTAs (`scripts/pseo/ab-test-ctas.mjs`) in production
- [ ] i18n eval pass (`pseo:i18n-eval`) before locale expansion

## P2 — Architecture (optional)

Deferred intentionally to avoid breaking static build:

- [ ] `generateStaticParams` / sitemap reads from Supabase at build time
- [ ] Page components fetch from DB instead of JSON imports
- [ ] Single canonical source (DB exports JSON for build, or JSON deprecated)

## P3 — Scale & links

- [ ] Expand screenshot corpus beyond 1,000 targets
- [ ] PR / hub backlink campaign (`scripts/pseo/hub-backlinks.mjs`)
- [ ] Workflow template pages at scale (`/workflows/[slug]` expansion)

## References

- Seed: `npm run pseo:seed`
- Done record: [pSEO platform & seed](../done/pseo-platform-and-seed.md)
