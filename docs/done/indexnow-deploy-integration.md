# IndexNow deploy integration

**Shipped:** 2026-09-01  
**Backlog:** [pseo-operations.md](../todo/pseo-operations.md) P1 IndexNow items

## Summary

Completed the IndexNow loop: deploy-time hub pings via GitHub Actions + Bing WMT ops runbook. Publish-batch pings (existing) handle new leaf URLs; deploy pings handle hub/schema/link changes when publish is paused.

## Research synthesis (10 tracks)

| Track | Key finding |
|-------|-------------|
| Protocol | POST to `api.indexnow.org`; 10k URL/batch protocol max (ForgeKit caps 500); 200/202 success; 429 + Retry-After |
| Engines | Bing/Yandex/Naver/Seznam/Yep/Amazon; **not Google**; ~5–10% effective search surface for US dev-tools |
| Bing WMT | URL-prefix `https://useforgekit.dev`; receipts under URL Submission → IndexNow; no separate key registration |
| Vercel triggers | **Not** buildCommand (URLs not live); **not** Deploy Hooks (inbound only); GHA `repository_dispatch` → cron route |
| URL strategy | Hub-only on deploy (~13 URLs); publish worker for leaf paths; avoid full-sitemap dumps ("batch mode") |
| Dedup | Hub vs leaf paths disjoint; no "skip deploy if publish ran today" |
| Observability | Retry + alert on 403/422 via `PSEO_OPS_EMAIL`; fail-open on publish/deploy |
| GHA vs webhook | GHA chosen (no Pro webhook setup); `CRON_SECRET` in GitHub, `INDEXNOW_KEY` stays Vercel-only |
| Change detection | v1: static hub list; v2: `pages.updated_at` diff + dedup ledger |
| Industry | Sitemap (inventory) + IndexNow (change feed) + GSC (Google); hours vs days for Bing crawl queue |

## Implementation

| Piece | Path |
|-------|------|
| Retry + timeout | `src/lib/pseo/indexnow.ts` |
| Deploy hub URLs | `src/lib/pseo/indexnow-deploy.ts` |
| Cron route | `GET /api/cron/pseo-indexnow` |
| GHA trigger | `.github/workflows/indexnow-deploy.yml` |
| CLI | `npm run pseo:indexnow` |
| Ops runbook | `docs/ops/indexnow-deploy.md` |
| Bing WMT checklist | `docs/ops/bing-webmaster-indexnow-checklist.md` |

## Expected advantage

- **Google:** No direct benefit; GSC URL Inspection cron remains primary
- **Bing ecosystem:** Faster hub recrawl after engineering deploys; Copilot/DDG citation eligibility
- **While publish paused:** Deploy pings still signal template/schema fixes on existing pages

## Ops completed (2026-09-02)

- [x] Add `https://useforgekit.dev` in Bing Webmaster Tools (GSC one-click import)
- [x] Submit `https://useforgekit.dev/sitemap.xml` (status: Processing)
- [x] IndexNow API pings return 200 (13 hub URLs via `npm run pseo:indexnow`)
- [x] Add `CRON_SECRET` to GitHub repo secrets (for deploy-triggered pings via GHA)

## v2 backlog (not shipped)

- `indexnow_pings` table + `/dashboard/pseo` panel
- Incremental diff from `pages.updated_at`
- IndexNow on prune/noindex (deletion signals)
