# pSEO indexation engineering (Sep 2026)

**Shipped:** 2026-09-01  
**Playbook:** [Programmatic SEO](../playbooks/programmatic-seo-playbook.md)  
**Ops (ongoing):** [pseo-operations.md](../todo/pseo-operations.md#p0---indexation-ramp-sep-2026)

Engineering pass to improve crawl priority and pilot safety while impression index rate was 3.8% (publish paused).

## What shipped

| Item | Implementation |
|------|----------------|
| Commercial-first sitemap | `commercial` shard, 500-URL cap; `screenshots-head` only (tail deferred) |
| Sitemap index order | commercial → comparisons → best-api → pdf → … → qr |
| Internal linking | `CommercialDiscoveryLinks` on `/` + `/docs`; cross-category links on all templates; footer `/alternatives` + `/workflows` |
| Pilot gate | Screenshot + QR publish frozen; cadence **30/day** (25/day at 50–70%) |
| Dashboard cadence | `getLivePublishCadence()` live GSC-driven |
| URL Inspection cron | 1,200/day, priority cap 50/day; PASS/inspected + PASS/published metrics |
| GSC ops alerts | `PSEO_OPS_EMAIL` (default AgentMail inbox) |
| CLI tooling | `npm run pseo:url-triage`, `npm run pseo:weekly-log` |
| Schema | `@graph` (Organization + SoftwareApplication) on homepage; FAQPage on tool pages |
| Quality | `/results/[slug]` noindex; sibling overlap threshold **60%** (was 85%) |
| Redirect | `/sitemap-screenshots.xml` → `screenshots-head` |

## Related done records

- [pseo-indexation-p0-sprint.md](./pseo-indexation-p0-sprint.md) — P0 crawl-priority sprint (Sep 2026)
- [pseo-monitoring-and-crons.md](./pseo-monitoring-and-crons.md) — GSC crons, IndexNow, pilot gate CLI
- [pseo-publish-queue.md](./pseo-publish-queue.md) — staged rollout worker
- [pseo-platform-and-seed.md](./pseo-platform-and-seed.md) — corpus + high-intent retrofit

## Verification

```bash
npm run pseo:url-triage
npm run pseo:weekly-log
npm run pseo:gsc
npm run build   # sitemap generation
```

## Ops still open

Manual hub indexing, directory submissions, weekly GSC review — see [indexation-week-3.md](../ops/indexation-week-3.md) and [pseo-operations.md](../todo/pseo-operations.md).
