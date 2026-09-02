# Asset Pipeline

**Shipped:** 2026-08-26  
**Playbook:** [asset-pipeline-playbook.md](../playbooks/asset-pipeline-playbook.md)  
**Backlog:** [performance-and-assets.md](../done/performance-and-assets.md)

## Architecture

Hybrid delivery:

| Surface | Path |
|--------|------|
| Marketing images | `next/image` + `/marketing/**` (local or CDN) |
| Product binaries (shots/PDFs) | Cloudflare R2 → `cdn.useforgekit.dev` |
| Job API | Keep `202` + poll; `resultUrl` is HTTPS CDN when R2 is configured |
| Marketing OG | `src/app/opengraph-image.tsx` (not `/api/v1/og`) |
| QR | Sync; Disposition + ETag + Cache-Control |

Product full PNGs never go through `/_next/image` as source of truth. Only `display.webp` / `thumb.webp` are allowlisted for IO.

## What shipped

### Phase 0 - R2 + config
- `src/lib/storage/r2.ts` (`putObject`, `publicUrl`, immutable Cache-Control)
- `next.config.ts` `images` allowlists (AVIF/WebP, 31d TTL, marketing + shot derivatives)
- Env stubs: `R2_*` in `.env.example` + `scripts/setup-vercel-env.mjs`

### Phase 1 - Marketing / CWV
- IBM Plex Sans **variable** weight; mono preload off
- `ForgeMark`, lucide named re-exports (`src/components/icons.ts`)
- `apple-icon.png`, `favicon.ico`, schema logo → `/icon.svg`
- Hero poster `public/marketing/home/hero-poster.webp` + poster-first `HeroLiveCapture`
- Root `opengraph-image.tsx`

### Phase 2 - Capture + headers
- `src/lib/capture/{limits,read-capped,shot-pipeline}.ts`
- Jobs write R2 (fallback data URL if unset); no base64 in durable job JSON when R2 is on
- Screenshot/PDF/jobs: `maxDuration = 60`, `Cache-Control: private, no-store` (nodejs is default; explicit `runtime` omitted for `cacheComponents` compat)
- QR/OG: Disposition, ETag, Cache-Control, nosniff
- ToolShell / ApiPlayground / results accept `https:` previews

### Phase 2b - Durable jobs
- Migration `supabase/migrations/20250830000000_render_jobs.sql` (applied)
- Jobs persist to `render_jobs`; processing via `after()` (survives response end)
- Region pin: `vercel.json` → `iad1`
- In-memory Map retained only as local fallback / hot cache

### Phase 3 - pSEO LCP
- Server `ScreenshotLcpImage` (poster or seeded CDN `display.webp` + LQIP)
- `LiveApiDemo` moved below fold on `/screenshots/[site]`
- Live `ScreenshotPreview` is progressive enhancement only

## Ops checklist

### Cloudflare + R2 (done 2026-09-02)

- [x] Cloudflare: buckets `forgekit-binaries` / `-dev`, custom domain `cdn.useforgekit.dev`, cache rules — [cdn-monitoring-ops.md](./cdn-monitoring-ops.md)
- [x] `R2_*` env vars in `.env.local` (local dev)
- [x] `R2_*` env vars on Vercel Production + Preview (confirmed 2026-09-02)

### Ongoing

- [ ] Vercel → Usage → Image Optimization: watch transforms vs cache hits
- [ ] Pro Spend Management alerts at 50% / 75% / 100% (optional)
- [x] Reject PRs that pipe product CDN **full** PNGs through `next/image` outside allowlisted `display`/`thumb` — enforced via `remotePatterns` + code review

## Verification

```bash
npm run typecheck
npm run build
curl -sI "https://cdn.useforgekit.dev/shots/public/0a1e76390801ae25/display.webp" | grep -i cf-cache-status
# Job poll should return https://cdn… when R2 configured
```

## Out of scope (playbook Phase 5)

Extreme catalog / Cloudflare Images transformation API.
