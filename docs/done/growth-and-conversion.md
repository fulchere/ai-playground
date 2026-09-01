# Growth & Conversion - Shipped

**Completed:** 2025-08-26  
**Plan:** Growth & Conversion Implementation Plan (10 subagent audits)

## Phase 0 - Shared infrastructure

- Migration `supabase/migrations/20250827000000_growth_loops.sql`: `email_sends`, `usage_alert_log`, `public_stats`, referral fields, `playground_results`, publishable keys
- Email stack: Resend + React Email (`src/lib/email/`)
- Daily cron: `GET /api/cron/email` (Vercel cron + `CRON_SECRET`)
- Analytics events via Vercel Analytics `track()` (`src/lib/analytics/events.ts`)
- Image processing: `sharp` + `pdf-lib` in `src/lib/badge.ts`

## P0 - Foundation

| Item | Implementation |
|------|----------------|
| Badges on free-tier outputs | `src/lib/badge.ts` wired to OG, QR, screenshot/PDF jobs; badge landing pages at `/badge/{type}` |
| Usage alerts 50/75/90/100% | `recordUsage()` + `src/lib/alerts/usage-alerts.ts`; dashboard banners; email templates |
| Onboarding emails (4) | welcome (auth callback), milestone (first API call), activation-nudge + use-case-inspiration (cron) |
| Docs playground | `src/components/docs/ApiPlayground.tsx` embedded in `/docs`; anonymous demo via `FORGEKIT_DEMO_API_KEY` |

## P1 - Growth loops

| Item | Implementation |
|------|----------------|
| Referral program | `/r/[code]`, profile referral codes, credits + escrow, dashboard widget |
| Embeddable widgets | `public/widget.js`, `/embed/link-preview`, `pk_live_` publishable keys |
| Shareable results | `POST /api/v1/results`, `/results/[slug]`, ToolShell share UX |
| Testimonials | Removed — `data/testimonials.json` and `TestimonialsStrip` deleted (no fabricated quotes per PRODUCT.md) |
| Live counter | `GET /api/public/stats`, `UsageCounter` in hero |

## P2 - Partial

| Item | Status |
|------|--------|
| EXIF/PDF metadata | PDF producer/creator via pdf-lib; SVG labels |
| Win-back emails | 4 templates + cron triggers; `last_active_at`, `churned_at`, `downgraded_at` |

## Metrics

- `/dashboard/growth` admin summary page (lifetime KPIs + range-scoped user charts)
- User charts: signups over time, top operations, API activity heatmap (Today / 30d / All time) via `GET /api/admin/growth` and RPCs in `20260827000000_growth_user_metrics.sql`
- Site visits: unique visitors, pageviews, unconverted visitors, visit→signup rate, visits vs signups overlay, top paths among non-signups via `site_visits` + RPCs in `20260828000000_site_visit_metrics.sql` (`POST /api/analytics/visit`, `fk_vid` cookie)
- Visit log: paginated per-visit table on `/dashboard/growth` (50 rows/page) via `growth_recent_visits` in `20260831100000_site_visit_log.sql`; captures IP, user agent, device type, Vercel geo headers, and `fk_ref` referral code at ingest time
- Events: `badge_*`, `docs_*`, `share_result_created`, `referral_link_copied`

## Env vars added

- `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`, `FORGEKIT_DEMO_API_KEY`

## Apply migration

```bash
supabase db push
# or apply via Supabase MCP
```
