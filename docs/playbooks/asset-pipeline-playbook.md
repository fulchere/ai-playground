# ForgeKit Asset Pipeline Playbook

> Media and binary-delivery patterns for a Next.js marketing site plus screenshot / PDF / OG / QR generation APIs (2026).

---

## Executive Summary

ForgeKit has two asset worlds that must not share one strategy:

1. **Marketing / docs UI** — brand photography, diagrams, icons, fonts. Optimize for LCP, CLS, and predictable CDN costs via `next/image` + `next/font`.
2. **Product binaries** — screenshots, PDFs, OG PNGs, QR codes returned by APIs. Optimize for fidelity, streaming, cache-key stability, and egress — **not** through `/_next/image`.

Rule of thumb: **display** assets go through the image optimizer; **download / API / social-card** assets are generated once, stored (R2/S3/Blob), and served with explicit `Content-Type`, `Content-Disposition`, and CDN cache keys.

---

## Table of Contents

1. [next/image: marketing vs UGC screenshots](#1-nextimage-marketing-vs-ugc-screenshots)
2. [AVIF / WebP, quality, sizes / srcset](#2-avif--webp-quality-sizes--srcset)
3. [When NOT to use next/image](#3-when-not-to-use-nextimage)
4. [Self-hosting vs Vercel Image Optimization cost](#4-self-hosting-vs-vercel-image-optimization-cost)
5. [Font strategy](#5-font-strategy)
6. [Preloading LCP images and fonts](#6-preloading-lcp-images-and-fonts)
7. [SVG optimization and icon systems](#7-svg-optimization-and-icon-systems)
8. [Blur placeholders / LQIP](#8-blur-placeholders--lqip)
9. [Caching headers](#9-caching-headers)
10. [Large binary API responses](#10-large-binary-api-responses)
11. [ForgeKit reference architecture](#11-forgekit-reference-architecture)
12. [Implementation checklist](#12-implementation-checklist)

---

## 1. next/image: marketing vs UGC screenshots

### Marketing images (heroes, feature shots, blog art)

| Setting | Recommendation |
| --- | --- |
| Source | Static import from `public/` or CMS with stable URLs |
| Component | `next/image` with accurate `sizes` |
| Format | Prefer AVIF → WebP negotiation (see §2) |
| Quality | `75` default; `60` for decorative; `90` only for hero photography |
| Loading | Exactly one LCP image with `preload` (Next 16) / `priority` (≤15) |
| Placeholder | `placeholder="blur"` via static import or stored LQIP |
| Domains | Strict `remotePatterns` + `localPatterns` allowlists |

```tsx
// Hero — marketing
import hero from "@/public/marketing/hero.avif";

<Image
  src={hero}
  alt="ForgeKit API generating a page screenshot"
  preload // Next.js 16+ (priority deprecated)
  sizes="100vw"
  placeholder="blur"
  quality={75}
  className="h-auto w-full"
/>
```

```tsx
// Card grid — marketing
<Image
  src={cardSrc}
  alt=""
  width={640}
  height={360}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 320px"
  quality={60}
/>
```

### User-generated / API screenshots (product output on SEO pages)

Screenshots are **content fidelity assets**, not decorative photos. Re-encoding through `/_next/image` often:

- Softens text (AVIF/WebP at q=75 ruins UI chrome)
- Multiplies transform cost (every viewport × quality × format = billable variants)
- Breaks “this is the real capture” trust on programmatic SEO pages

| Strategy | When |
| --- | --- |
| **A. Pre-render display variants** | SEO pages at scale. At capture time, write `full.png` + `display.webp` (e.g. 1200w, q=82) + `thumb.webp` (480w) to object storage. Serve display/thumb with `next/image` **or** plain `<img>` from CDN. |
| **B. Bypass optimizer for full fidelity** | “Download original” / API consumers. Serve PNG/JPEG with `unoptimized` or direct CDN URL. |
| **C. Never optimize animated / huge full-page captures via next/image** | Full-page screenshots often exceed sensible transform budgets (and Vercel’s **10 MB** transformed-image limit). Store and stream instead. |

```tsx
// SEO page preview — use a pre-baked display derivative, not the raw PNG
<Image
  src={`https://cdn.useforgekit.dev/shots/${slug}/display.webp`}
  alt={`Screenshot of ${hostname}`}
  width={1200}
  height={675}
  sizes="(max-width: 768px) 100vw, 720px"
  quality={75}
  placeholder="blur"
  blurDataURL={meta.lqip} // stored at capture time
/>

// “Open original” — skip next/image
<a href={`https://cdn.useforgekit.dev/shots/${slug}/full.png`} download>
  Download PNG
</a>
```

**Capture pipeline contract (write once):**

```
shots/{tenant}/{id}/
  full.png          # or .webp if source allows; lossless-ish for UI
  display.webp      # max-width 1280–1600, q≈80–85
  thumb.webp        # max-width 480, q≈70
  meta.json         # width, height, lqip, capturedAt, cacheVersion
```

---

## 2. AVIF / WebP, quality, sizes / srcset

### Content negotiation

Next.js picks the first format in `images.formats` that the browser’s `Accept` header supports. Order = preference.

```ts
// next.config.ts
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"], // AVIF first = smaller bytes, slower encode
    // formats: ["image/webp"],            // prefer when cache-miss / CPU cost dominates
    qualities: [60, 75, 90],               // Next 16: allowlist; default is often [75]
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 31,    // 31 days — fewer re-transforms
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.useforgekit.dev",
        pathname: "/marketing/**",
      },
      {
        protocol: "https",
        hostname: "cdn.useforgekit.dev",
        pathname: "/shots/**/display.webp",
      },
    ],
    localPatterns: [{ pathname: "/marketing/**" }],
  },
};
```

| Choice | Prefer when |
| --- | --- |
| AVIF first | Hot marketing heroes, high repeat traffic, warm CDN cache |
| WebP only | Long-tail programmatic pages (many unique screenshots → many cold encodes) |
| Source JPEG/PNG | Fallback only; do not ship as primary delivery |

**ForgeKit recommendation:** marketing site = AVIF+WebP. Screenshot *display* derivatives = WebP-only at write time (no on-demand AVIF encode storm for thousands of SEO URLs).

### Quality

- **60** — cards, thumbnails, decorative
- **75** — default body/marketing (Next default; stay here)
- **90** — hero photography only; never for screenshots (text looks soft before bytes shrink)

Restrict with `qualities` so clients cannot explode the transform matrix via `/_next/image?q=…`.

### `sizes` / srcset (highest-ROI knob)

Without `sizes`, responsive images often behave like **100vw**. Wrong `sizes` routinely doubles bandwidth.

| Layout | Example `sizes` |
| --- | --- |
| Full-bleed hero | `100vw` |
| Constrained hero (~1200px) | `(max-width: 1280px) 100vw, 1200px` |
| 3-col card grid | `(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw` |
| Fixed 320px thumb | `320px` |
| `fill` in sidebar | `(max-width: 768px) 100vw, 360px` |

`deviceSizes` + `imageSizes` define candidate widths; the browser picks using `sizes` and DPR. Trim unused widths to cut transform cardinality (and Vercel transform bills).

---

## 3. When NOT to use next/image

| Asset | Use instead | Why |
| --- | --- | --- |
| **OG / Twitter images** | `opengraph-image.tsx` / `ImageResponse` (`next/og`) or pre-rendered PNG on CDN | Social crawlers need a stable absolute URL to a PNG/JPEG; optimizer URLs and Accept negotiation are wrong here |
| **API-returned binaries** (screenshot, PDF, QR) | Route Handler → stream / redirect to object storage | Not browser-responsive display; need `Content-Disposition`, auth, exact bytes |
| **SVG icons / logos** | Inline component, sprite, or `<img src="…svg" unoptimized>` | Vectors don’t benefit from raster optimization; SVG via optimizer is an XSS footgun (`dangerouslyAllowSVG`) |
| **Animated GIF / APNG** | CDN as-is or video (`<video>`) | Optimizer often poorly suited; prefer MP4/WebM for motion |
| **Tiny images (&lt; ~10 KB)** | `unoptimized` or inline | Transform overhead &gt; savings |
| **Static export (`output: 'export'`)** | `images.unoptimized` or external `loaderFile` | No Node optimizer on pure static hosts |
| **Already-optimized CDN URLs** (Cloudinary/imgix/CF Images) | Custom `loader` / direct URL | Don’t double-optimize |
| **Art direction (different crops)** | `getImageProps()` + `<picture>` | Need multiple sources / media queries |
| **Downloads** | Anchor to CDN with `Content-Disposition: attachment` | User wants original file, not a resized derivative |

```tsx
// SVG — do not pipe through optimizer
<img src="/brand/mark.svg" alt="ForgeKit" width={32} height={32} />

// Or React icon
import { Camera } from "lucide-react";
```

**OG pattern (file convention — preferred for marketing routes):**

```tsx
// app/(marketing)/opengraph-image.tsx
import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Og() {
  return new ImageResponse(
    (
      <div tw="flex h-full w-full items-center bg-slate-950 text-white text-6xl p-16">
        ForgeKit
      </div>
    ),
    { ...size }
  );
}
```

For API-driven OG (`/api/og?title=…`), set long CDN cache headers and **version the URL** (`?v={contentHash}`) so scrapers pick up updates.

---

## 4. Self-hosting vs Vercel Image Optimization cost

### Current Vercel model (default, post–Feb 2025)

Billed on **transformations + cache reads + cache writes** (not only “unique source images”). Hobby includes ~5K transforms / 300K cache reads / 100K cache writes per month; on-demand roughly:

| Meter | Order of magnitude |
| --- | --- |
| Transformations | ~$0.05–$0.08 / 1K (cache MISS/STALE) |
| Cache reads | ~$0.40–$0.64 / 1M (8 KB units) |
| Cache writes | ~$4–$6.40 / 1M (8 KB units) |

Legacy Enterprise may still be on **$5 / 1K source images**. Confirm in team billing.

Also bill: Fast Data Transfer + Edge Requests for delivered bytes.

Hard limits: transformed image ≤ **10 MB**; source ≤ **8192×8192**; optimizable types JPEG/PNG/WebP/AVIF.

### Cost levers (official + field practice)

1. Raise `minimumCacheTTL` (e.g. 31 days) for stable marketing assets  
2. Shrink `formats` (drop AVIF if transform volume hurts)  
3. Tighten `qualities`, `deviceSizes`, `imageSizes`  
4. Strict `remotePatterns` / `localPatterns`  
5. `unoptimized` for SVG / tiny / already-final assets  
6. **Pre-generate** display derivatives for screenshot SEO (avoid on-demand matrix)

### Decision matrix for ForgeKit

| Workload | Recommendation |
| --- | --- |
| Marketing site (&lt; few thousand hot images) | Stay on Vercel IO; configure allowlists + TTL |
| Programmatic SEO with 10k–100k+ unique screenshots | **Do not** run every shot through Vercel IO. Write WebP display variants to R2/S3; serve via CDN. Optional: `loader` pointing at your CDN |
| Self-hosted Next (`output: 'standalone'`) | Install platform-matched `sharp`; pay CPU/disk only; consider custom image cache handler for shared storage |
| Extreme catalog scale | Cloudflare Images / imgix / Cloudinary / homegrown Sharp Lambda + R2 |

**Hybrid (recommended):** Vercel IO for `/marketing/**` only. Product screenshots, PDFs, OG, QR never touch `/_next/image` as sources of truth.

---

## 5. Font strategy

### Defaults for ForgeKit marketing

1. **`next/font` always** — self-hosts at build; no runtime `fonts.googleapis.com`  
2. **Variable fonts** over 3–4 static weights  
3. **Subset aggressively** (`latin` unless you need more)  
4. Prefer **`next/font/local`** for brand fonts and CI determinism (Google fetch can flake builds)

```ts
// app/fonts.ts
import { Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

export const sans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  preload: true, // primary UI font only
  adjustFontFallback: true,
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  preload: false, // code blocks are rarely LCP
});

export const display = localFont({
  src: [{ path: "./fonts/ForgeDisplay-Var.woff2", weight: "100 900" }],
  variable: "--font-display",
  display: "swap",
  preload: true, // only if used in first viewport headline
  declarations: [{ prop: "font-feature-settings", value: '"ss01"' }],
});
```

### Google vs local

| Use `next/font/google` | Use `next/font/local` |
| --- | --- |
| Inter / system-like UI, fast iteration | Licensed brand faces |
| OK if CI caches `.next/cache` | Deterministic / air-gapped builds |
| Auto subset via `subsets` | Custom unicode-range via `pyftsubset` |

### Unicode-range / subsetting

- Google path: `subsets: ['latin']` (add `latin-ext`, `cyrillic`, etc. only when content needs them)  
- Local path: `pyftsubset` / fonttools → WOFF2 with `--unicodes` or `--text-file`  
- Variable fonts: subset glyphs **and** drop unused axes (weight-only often enough)  
- Target: **≤2 font files** on cold LCP path; ideally one variable sans

### `font-display`

- **`swap`** — marketing headlines (fast text, minor swap)  
- **`optional`** — body text when CLS/LCP sensitivity is extreme (may keep fallback on slow networks)  
- Keep `adjustFontFallback: true` to minimize CLS on swap

### OG / ImageResponse fonts

Load TTF/OTF once (module scope or cache), pass into `ImageResponse`. Do not rely on `next/font` CSS there — edge OG needs explicit font ArrayBuffers.

---

## 6. Preloading LCP images and fonts

### Images (Next.js 16)

- Use **`preload`** on the **single** LCP image (replaces deprecated `priority`)  
- Do **not** combine with conflicting `loading` / ad-hoc `fetchPriority` unless you know why  
- For art-directed LCP (different mobile/desktop images), avoid dual `preload`; use `fetchPriority="high"` on the visible candidate  
- Accurate `sizes` matters as much as preload — wrong candidate = slow LCP

```tsx
<Image src={hero} alt="…" preload sizes="100vw" placeholder="blur" />
```

### Fonts

- `next/font` injects `<link rel="preload">` when `preload: true` (default)  
- Preload **only** fonts used in the first viewport (usually 1 variable family)  
- Set `preload: false` on mono / secondary families  
- Fonts are CORS mode — same-origin preloads still need correct handling (next/font does this)

### Budget

Cold load critical path should compete for bandwidth among roughly:

1. One LCP image  
2. One primary font file  
3. Critical CSS / JS shell  

Everything else: lazy, deferred, or below-fold.

---

## 7. SVG optimization and icon systems

### SVGO (authoring / build)

```js
// svgo.config.mjs
export default {
  multipass: true,
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          removeViewBox: false, // required for scaling
        },
      },
    },
    { name: "prefixIds" }, // avoid clipPath / gradient collisions
    // For monochrome icons only:
    // { name: "removeAttrs", params: { attrs: "(fill|stroke|style)" } },
    // { name: "addAttributesToSVGElement", params: { attributes: [{ fill: "currentColor" }] } },
  ],
};
```

- Spot-check filters/animations after optimize  
- Never enable `dangerouslyAllowSVG` for untrusted remote SVG through `/_next/image`

### Icon system tiers

| Tier | Approach | When |
| --- | --- | --- |
| **A** | `lucide-react` **named imports** | App UI, docs, most marketing |
| **B** | SVG sprite (`<use href="/icons.svg#id">`) | Many repeated icons, want zero per-icon JS |
| **C** | Inline SVGR components | Brand marks needing props / animation |

**lucide-react tree-shaking rules:**

```ts
// ✅
import { Camera, FileText, QrCode } from "lucide-react";

// ❌ pulls the world
import * as Icons from "lucide-react";
const map = { Camera, FileText, … }; // dynamic maps defeat shaking if huge
```

Avoid barrel re-exports that break ESM shaking. Prefer a small `icons.ts` that re-exports only used symbols.

**Sprite path (scale):** build script from `lucide-static` → `public/icons.svg`; cache with immutable hash filename. Sprites win on HTML size; components win on DX. Hybrid packages (dev components → prod sprite) exist if bundle size becomes an issue.

---

## 8. Blur placeholders / LQIP

| Source | Technique |
| --- | --- |
| Static import `jpg/png/webp/avif` | `placeholder="blur"` — Next generates `blurDataURL` at build |
| Remote / CDN screenshots | Store ~8–16 px LQIP (base64) in `meta.json` at capture time |
| CMS | Plaiceholder / Sharp thumbnail → persist beside asset; never compute on every request in the hot path |
| Solid color | Tiny 1×1 data URL or CSS `background-color` matching dominant color |

**CLS rule:** LQIP is polish; **width/height or `fill` + aspect ratio** is the layout fix.

```tsx
<Image
  src={displayUrl}
  width={meta.width}
  height={meta.height}
  placeholder="blur"
  blurDataURL={meta.lqip} // keep tiny — large data URIs bloat HTML
  sizes="…"
/>
```

Skip blur for icons, SVGs, and tiny assets.

---

## 9. Caching headers

### Static app assets

| Path | Header |
| --- | --- |
| `/_next/static/*` | `public, max-age=31536000, immutable` (framework default) |
| Hashed fonts / sprites | Same — content-addressed filenames |
| `/public` without hash | Short TTL or rename-on-change |

### `next/image` optimized responses

- `Vary: Accept`  
- Static media: long immutable cache  
- Dynamic: `public, max-age={ttl}, must-revalidate` where TTL ≥ `minimumCacheTTL` and upstream `Cache-Control`  
- Cache key includes: project, `url` (content hash for local), `w`, `q`, normalized `Accept`  

**Implication:** signed URLs with rotating query strings = cache miss storm. Proxy to a stable path if you must authorize.

### Generated product assets (screenshots, PDF, OG, QR)

```http
# Immutable content-addressed object
Cache-Control: public, max-age=31536000, immutable
ETag: "<content-hash>"

# Mutable but CDN-friendly (weekly screenshot refresh)
Cache-Control: public, s-maxage=604800, stale-while-revalidate=86400
```

OG / social: long `s-maxage` **plus** URL versioning (`?v=hash`) because platform scrapers ignore your TTLs.

### Marketing HTML (App Router)

Use ISR / `revalidate` / Cache Components appropriately; don’t set `immutable` on HTML that embeds asset URLs you rotate without hash changes.

---

## 10. Large binary API responses

### Principles

1. **Generate → store → redirect/stream** for anything big or reusable  
2. Never `await res.arrayBuffer()` into memory for multi‑MB PDFs/screenshots on the hot path when you can stream  
3. Prefer **302/307 to CDN** for public artifacts; stream only when auth or one-time tokens require it  
4. Set correct **`Content-Type`** and **`Content-Disposition`**  
5. Design **CDN cache keys** from stable params (tenant, template, content hash) — not raw request noise

### Content-Disposition

```http
# Inline preview (screenshot in browser)
Content-Type: image/png
Content-Disposition: inline; filename="acme-home.png"

# Download (PDF)
Content-Type: application/pdf
Content-Disposition: attachment; filename="invoice-1042.pdf"

# QR
Content-Type: image/png
Content-Disposition: inline; filename="qr.png"
```

Use RFC 5987 `filename*` for non-ASCII names.

### Streaming Route Handler

```ts
// app/api/v1/pdf/[id]/route.ts
import { open } from "node:fs/promises";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  // Prefer: fetch from R2/S3 and pipe body; local file shown for clarity
  const file = await open(`/tmp/pdfs/${id}.pdf`);
  const stat = await file.stat();

  return new Response(file.readableWebStream(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${id}.pdf"`,
      "Content-Length": String(stat.size),
      "Cache-Control": "private, no-store", // authenticated
    },
  });
}
```

Public cached variant:

```ts
export async function GET(req: Request) {
  const key = cacheKeyFromParams(req); // e.g. shots/{host}/{viewport}/{hash}.webp
  const url = await signedOrPublicUrl(key);

  // Best: redirect so CDN serves bytes
  return Response.redirect(url, 302);

  // Or proxy stream with shared cache headers:
  // const obj = await r2.get(key);
  // return new Response(obj.body, { headers: { ... , "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=86400" }});
}
```

### CDN cache key design (ForgeKit)

```
# Screenshots
/v1/shot/{scheme}/{host}/{pathHash}?vp={w}x{h}&full={0|1}&fmt={png|webp}&v={captureHash}

# PDF
/v1/pdf/{templateId}/{docHash}.pdf

# OG
/v1/og/{routeHash}?v={contentHash}

# QR
/v1/qr/{payloadHash}?ecc=M&size=256&fmt=png&v=1
```

Rules:

- Include every visual input in the key or `v` hash  
- Exclude auth tokens from the cache key (authorize, then fetch stable object)  
- `Vary` only on headers you truly need (avoid `Vary: *`)  
- For POST generate APIs: return `{ url, expiresAt }` pointing at GET-able cached object — don’t cache POST bodies

### Runtime choice

| Work | Runtime |
| --- | --- |
| `next/og` Satori cards | Edge |
| Puppeteer/Playwright screenshots, PDF engines | Node (or dedicated worker) |
| Streaming from R2 | Node or Edge fetch proxy |

Keep heavy browsers **off** the Next request path when possible — queue + worker + object storage.

### Payload hygiene

- Cap screenshot dimensions and PDF page counts at the API layer  
- Compress display WebP for web embeds; keep PNG for “original”  
- QR: PNG or SVG; SVG often smaller and crisp — serve as `image/svg+xml` without raster optimizer  

---

## 11. ForgeKit reference architecture

```
                    ┌──────────────────────────────────────┐
                    │           Marketing Next.js           │
                    │  next/font · next/image (marketing/)  │
                    │  lucide named imports · SVGO sprites  │
                    └───────────────┬──────────────────────┘
                                    │ display.webp + lqip
                                    ▼
┌─────────────┐   job    ┌─────────────────┐   put    ┌─────────────┐
│ API / Queue │ ───────► │ Workers         │ ───────► │ R2 / S3 /   │
│ shot·pdf·og │          │ Playwright/PDF  │          │ Blob + CDN  │
│ qr          │ ◄─────── │ sharp derivatives│ ◄─────── │             │
└──────┬──────┘  urls    └─────────────────┘          └──────┬──────┘
       │                                                    │
       │  302 / stream + Content-Disposition                │
       ▼                                                    ▼
   API clients                                         SEO pages / OG scrapers
```

### Pipeline by product surface

| Surface | Generate | Store | Deliver to browsers | Deliver to API clients |
| --- | --- | --- | --- | --- |
| Marketing art | Design export → AVIF/WebP | Repo `public/` or CDN | `next/image` + preload LCP | n/a |
| Screenshot SEO | Playwright → full + display + thumb + lqip | `shots/…` | `next/image` on **display** only | PNG/WebP URL or stream |
| PDF | Template engine | `pdfs/{hash}.pdf` | Embed via object URL / download link | `attachment` stream or signed URL |
| OG | `ImageResponse` or worker PNG | Optional CDN copy | Absolute `og:image` URL | Same |
| QR | Generator lib | Optional cache by payload hash | `<img>` or inline SVG | PNG/SVG bytes |

### `next.config.ts` sketch (ForgeKit)

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "cdn.useforgekit.dev", pathname: "/marketing/**" },
      { protocol: "https", hostname: "cdn.useforgekit.dev", pathname: "/shots/**/display.webp" },
      { protocol: "https", hostname: "cdn.useforgekit.dev", pathname: "/shots/**/thumb.webp" },
    ],
    localPatterns: [{ pathname: "/marketing/**" }],
  },
  async headers() {
    return [
      {
        source: "/icons/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

---

## 12. Implementation checklist

### Marketing site

- [ ] Static-import LCP hero; `preload` + correct `sizes` + blur  
- [ ] One variable UI font preloaded; secondary fonts `preload: false`  
- [ ] `qualities` / `deviceSizes` trimmed; `minimumCacheTTL` ≥ 31d for stable art  
- [ ] lucide **named** imports only; SVGO on custom SVGs with `removeViewBox: false`  
- [ ] No `dangerouslyAllowSVG` unless CSP + `contentDispositionType` hardened  

### Screenshot / PDF / OG / QR APIs

- [ ] Write derivatives at generation time; don’t rely on `/_next/image` for UGC fidelity  
- [ ] Content-addressed or versioned CDN keys  
- [ ] Stream or redirect; set `Content-Type` + `Content-Disposition`  
- [ ] Authenticated downloads: `Cache-Control: private, no-store` (or short signed URLs)  
- [ ] Public artifacts: `s-maxage` + `stale-while-revalidate`  
- [ ] OG: file convention or cached `/api/og` with `?v=` busting  
- [ ] Enforce max resolution / pages / payload size  

### Cost / observability

- [ ] Vercel: monitor Image Transformations vs Cache Reads/Writes  
- [ ] Spend alerts; allowlist paths so product CDN assets aren’t optimized accidentally  
- [ ] Pre-bake WebP for programmatic SEO; keep Vercel IO for brand imagery  

---

## Sources (2026)

- [Next.js Image docs](https://nextjs.org/docs/app/api-reference/components/image) — `preload`, `qualities`, SVG guidance  
- [Next.js Font docs](https://nextjs.org/docs/app/api-reference/components/font)  
- [Next.js streaming / Route Handlers](https://nextjs.org/docs/app/guides/streaming)  
- [opengraph-image convention](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image)  
- [Vercel Image Optimization pricing](https://vercel.com/docs/image-optimization/limits-and-pricing)  
- [Managing Image Optimization costs](https://vercel.com/docs/image-optimization/managing-image-optimization-costs)  
- [SVGO](https://github.com/svg/svgo)  

---

*Companion docs: [Programmatic SEO Playbook](./programmatic-seo-playbook.md), [Growth Loops Playbook](./growth-loops-playbook.md). Status: [done](../done/) · [todo](../todo/).*
