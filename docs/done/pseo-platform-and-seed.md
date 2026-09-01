# pSEO Platform & Database Seed

**Status:** Complete (Aug 2026)  
**Playbook:** [Programmatic SEO](../playbooks/programmatic-seo-playbook.md) - Phases 1–3 largely implemented at pilot scale

## Architecture (dual-source)

| Layer | Source | Purpose |
|-------|--------|---------|
| Build / public pages | `data/pseo/*.json` via `src/lib/pseo/data.ts` | Static generation, no DB at build time |
| Ops / monitoring | Supabase (`pages`, links, data points) | Dashboard, future refresh jobs, quality metrics |

```
JSON ──► Next.js build ──► ~1,493 static pages
JSON ──► npm run pseo:seed ──► Supabase (~1,421 rows + links)
Supabase ──► /dashboard/pseo (live counts)
```

## Shipped - schema & security

- [x] Supabase migrations: `pages`, `page_data_points`, `page_links`, `competitors`, `publish_queue`
- [x] RLS on all pSEO tables; public read for published pages
- [x] Security hardening migration (`20250826200000_security_hardening.sql`)
- [x] Remote project seeded via `npm run pseo:seed`

## Shipped - content corpus

| Segment | JSON records | Routes |
|---------|--------------|--------|
| Screenshots | 1,000 | `/screenshots/[site]` |
| QR use cases | 200 | `/qr-codes/[useCase]` |
| Integrations | 100 | `/integrations/[tech]` |
| Best API | 80 | `/best-api/[utility]/[language]` |
| Comparisons | 12 | `/comparisons/[competitor]` |
| Alternatives | 12 | `/alternatives/[competitor]` |
| PDF formats | 10 | `/pdf/[format]` |
| Hub pages | 7 | `/screenshots`, `/pdf`, etc. |

**Build output:** ~1,493 static pages (includes tool pages, workflows, hubs).

## Shipped - application code

- [x] Page templates + `PageShell`, breadcrumbs, related links, schema/metadata helpers
- [x] Link graph: `src/lib/pseo/link-graph.ts` + `links.ts`
- [x] Seed mappers: `src/lib/pseo/seed-mappers.ts`
- [x] Seed script: `scripts/pseo/seed-db.ts` (`--dry-run`, `--truncate`, `--emit-sql-dir`)
- [x] DB stats: `src/lib/pseo/db-stats.ts` → `/dashboard/pseo`
- [x] Segmented sitemap: `/sitemap.xml` + `/sitemaps/[segment]`

## Shipped - ops scripts (`npm run pseo:*`)

| Script | Purpose |
|--------|---------|
| `pseo:seed` | Upsert JSON → Supabase |
| `pseo:orphan-check` | ≥3 incoming links per page |
| `pseo:validate` | Quality gates |
| `pseo:schema-ci` | JSON-LD validation |
| `pseo:indexnow` | IndexNow ping helper |
| `pseo:gsc` | GSC monitor (stub without service account) |
| `pseo:generate-seeds` | Regenerate JSON matrices |
| `pseo:refresh-benchmarks` / `refresh-jobs` / `prune` / `enrich` | Operational hooks (not on cron yet) |

## Shipped - env & docs

- [x] `SUPABASE_SERVICE_ROLE_KEY` documented in `.env.example`
- [x] Orphan check passed; build passes; security advisors clean (except intentional `publish_queue` INFO)

## High-intent retrofit (2026-09-01)

GTM-driven pass on comparison, alternative, and best-api surfaces before Show HN. Corpus expansion **frozen** until GSC indexation ≥50% ([`docs/todo/pseo-operations.md`](../todo/pseo-operations.md)).

| Change | Location |
|--------|----------|
| FAQPage JSON-LD helper | [`src/lib/seo/schema.ts`](../../src/lib/seo/schema.ts) `faqPage()` |
| FAQ schema on comparisons + alternatives | [`src/app/comparisons/[competitor]/page.tsx`](../../src/app/comparisons/[competitor]/page.tsx), [`src/app/alternatives/[competitor]/page.tsx`](../../src/app/alternatives/[competitor]/page.tsx) |
| API-first template copy; starter URLs; webhook language removed | [`src/lib/pseo/templates.ts`](../../src/lib/pseo/templates.ts) |
| MCP de-emphasized on best-api pages | [`src/app/best-api/[utility]/[language]/page.tsx`](../../src/app/best-api/[utility]/[language]/page.tsx) |
| Corpus freeze guard on seed generation | [`scripts/pseo/generate-screenshot-targets.mjs`](../../scripts/pseo/generate-screenshot-targets.mjs) (`PSEO_CORPUS_FROZEN=1`) |

```bash
npm run pseo:schema-ci
npm run build   # comparisons + alternatives emit FAQPage when FAQs present
```

## Notes

- **Alternative page slugs in DB** use `{competitor}-alt` to satisfy unique `slug` constraint; URL paths remain `/alternatives/{competitor}` via `attributes.path`.
- **page_links** count is lower than in-memory link graph because links to non-pSEO routes (`/docs`, `/signup`, `/tools/*`) are not stored as page rows.
