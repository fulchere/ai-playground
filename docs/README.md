# ForgeKit Documentation

Strategy playbooks, implementation status, and remaining work for ForgeKit.

## Structure

| Folder | Purpose |
|--------|---------|
| [`playbooks/`](./playbooks/) | Long-form strategy and technical reference (source of truth for *how* to build) |
| [`done/`](./done/) | Completed initiatives with verification notes |
| [`todo/`](./todo/) | Backlog and next phases derived from playbooks |

## Playbooks

| Doc | Scope |
|-----|--------|
| [Programmatic SEO](./playbooks/programmatic-seo-playbook.md) | Page templates, linking, schema, sitemaps, rollout phases |
| [Core Web Vitals](./playbooks/cwv-playbook.md) | LCP, INP, CLS targets for tool and pSEO pages |
| [Asset Pipeline](./playbooks/asset-pipeline-playbook.md) | Images, fonts, API binary delivery, caching |
| [Growth Loops](./playbooks/growth-loops-playbook.md) | Viral badges, email, upsell, docs-as-growth |
| [Passive Income Runner-Ups](./playbooks/passive-income-runner-ups-playbook.md) | Monetization ideas #4–#10 (strategy; top 3 in `todo/`) |
| [New revenue portfolio (Sep 2026)](./todo/README.md#new-revenue-portfolio-sep-2026-research) | 10 researched streams; Top 3 = Evidence Packs, Agent Eyes, Agency Monitor |

## Status at a glance

**Shipped (Aug 2026):** Full pSEO static surface (~1,493 build pages), Supabase ops layer (1,421 pages seeded), monitoring dashboard, quality/orphan CI scripts, segmented sitemaps.

**Next up:** GSC live monitoring, DB-driven build path (optional), CWV/asset pipeline execution, growth-loop P0 items (badge, usage alerts, email sequences).

See [`done/README.md`](./done/README.md) and [`todo/README.md`](./todo/README.md) for detail.

## Related (in repo)

- API docs UI: `/docs` (`src/app/docs/page.tsx`)
- pSEO dashboard: `/dashboard/pseo`
- Seed command: `npm run pseo:seed`
- Migrations: `supabase/migrations/20250826100000_pages_pseo.sql`
