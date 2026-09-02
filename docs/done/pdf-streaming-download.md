# PDF streaming & presigned download

**Shipped:** 2026-09-02  
**Backlog:** [performance-and-assets.md](../done/performance-and-assets.md)

## What shipped

- Chromium `footerTemplate` watermark for PDFs (avoids pdf-lib on hot path when `watermark: true`)
- `render_jobs` columns: `r2_key`, `content_hash`, `bytes`, `user_id`
- Job poll JSON extended: `downloadUrl`, `bytes`, `contentHash`
- `GET /api/v1/jobs/{id}/download` — presigned 302 via `withApiAuth`
- `GET /api/v1/files/{hash}` — content-hash presigned redirect
- Webhook on completion when `payload.webhook.url` set
- `maxDuration` raised to 180–300s on screenshot/pdf routes
- Shared `fetchBrowserlessCapture()` in `src/lib/capture/fetch-browserless.ts`

## Verification

```bash
# Create PDF job, poll until completed, then:
curl -H "X-Api-Key: $KEY" -I "https://useforgekit.dev/api/v1/jobs/{id}/download"
# Expect 302 to presigned R2 URL
```
