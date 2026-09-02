# IndexNow deploy integration

**Shipped:** 2026-09-01  
**Research:** [indexnow-deploy-integration.md](../done/indexnow-deploy-integration.md)

IndexNow notifies Bing, Yandex, Naver, Seznam, Yep, and Amazonbot when priority URLs change. Google does not participate — keep GSC URL Inspection + sitemaps for Google.

## Architecture

```
Production deploy (main)
  └─ GitHub repository_dispatch (vercel.deployment.success)
       └─ GET /api/cron/pseo-indexnow (CRON_SECRET)
            └─ pingDeployIndexNow() → ~13 hub URLs

Daily publish cron (when unpaused)
  └─ GET /api/cron/pseo-publish
       └─ pingIndexNow(new page paths only)
```

| Trigger | URLs | Purpose |
|---------|------|---------|
| **Deploy** | Hubs + `/`, `/docs`, screenshot category hubs | Recrawl after engineering deploys (layout, schema, internal links) |
| **Publish batch** | Newly published leaf paths (≤500) | Notify on new pSEO pages |

Deploy pings do **not** duplicate publish-worker leaf URLs — hubs vs spokes are disjoint paths.

## Hub URL list

From `src/lib/pseo/indexnow-deploy.ts`:

- `/`, `/docs`
- `HUB_PATHS`: screenshots, pdf, qr-codes, comparisons, alternatives, integrations, best-api, workflows
- Screenshot category hubs: `/screenshots/saas`, `/screenshots/news`, `/screenshots/ecommerce`

Do **not** expand to full sitemap or commercial shard on deploy — Bing treats scheduled full dumps as "batch mode."

## Setup

### 1. GitHub Actions (deploy trigger)

Workflow: [`.github/workflows/indexnow-deploy.yml`](../../.github/workflows/indexnow-deploy.yml)

Requires `CRON_SECRET` in GitHub repo secrets (same value as Vercel) — **configured 2026-09-02**. Vercel for GitHub must emit `repository_dispatch` on production deploy success.

### 2. Bing Webmaster Tools (receipt verification)

See [bing-webmaster-indexnow-checklist.md](./bing-webmaster-indexnow-checklist.md):

1. Add `https://useforgekit.dev` in Bing WMT
2. Verify ownership (GSC import recommended)
3. Submit `https://useforgekit.dev/sitemap.xml`
4. After deploy, check **URL Submission → IndexNow** for receipts

### 3. Environment

| Var | Where |
|-----|-------|
| `INDEXNOW_KEY` | Vercel prod + `.env.local` |
| `CRON_SECRET` | Vercel prod + GitHub secrets |

## Verification

```bash
# Local / manual hub ping
npm run pseo:indexnow

# Cron route (loads CRON_SECRET from .env.local)
npm run cron:test -- pseo-indexnow --prod
```

Expected response:

```json
{
  "ok": true,
  "indexNow": { "ok": true, "status": 200, "urlCount": 13 }
}
```

Key file must return 200:

```bash
curl -sI "https://useforgekit.dev/${INDEXNOW_KEY}.txt"
```

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| **403** from IndexNow | Key file missing or body ≠ key; check rewrite + `INDEXNOW_KEY` |
| **422** | URL host mismatch; ensure `APP_URL` is `https://useforgekit.dev` |
| **429** | Rate limit; retries built in; reduce deploy frequency |
| No receipts in Bing WMT | Complete Bing site verification first |
| GHA workflow skipped | Confirm `client_payload.environment == 'production'` |

## Related

- [bing-webmaster-indexnow-checklist.md](./bing-webmaster-indexnow-checklist.md)
- [pseo-monitoring-and-crons.md](../done/pseo-monitoring-and-crons.md)
- [IndexNow spec](https://www.indexnow.org/documentation)
