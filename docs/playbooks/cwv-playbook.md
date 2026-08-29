# ForgeKit Core Web Vitals Playbook (Next.js 15 · 2026)

## Executive Summary

ForgeKit wins SEO and conversion when tool pages feel instant: screenshot demos, PDF generators, and OG builders are heavy by nature, but the **shell must stay fast**. Google ranks on **field** Core Web Vitals (CrUX, p75, 28-day window) - not Lighthouse. INP replaced FID in March 2024; any checklist still citing FID is obsolete.

| Metric | Good (pass) | Needs improvement | Poor |
|--------|-------------|-------------------|------|
| **LCP** | ≤ 2.5 s | 2.5–4.0 s | > 4.0 s |
| **INP** | ≤ 200 ms | 200–500 ms | > 500 ms |
| **CLS** | ≤ 0.1 | 0.1–0.25 | > 0.25 |

**ForgeKit “on fire” targets (engineering bar):**

| Layer | Target |
|-------|--------|
| Field CWV (CrUX / Speed Insights p75, mobile) | LCP ≤ **1.8 s**, INP ≤ **150 ms**, CLS ≤ **0.05** |
| Lab Lighthouse Performance (mobile, throttled) | **90+** (diagnostic only; not a ranking signal) |
| TTFB / server | ≤ **800 ms** good; aim **≤ 200–400 ms** for static/ISR tool hubs |
| JS on critical tool shell | Interactive island ≤ **~50–80 KB** gzipped before first paint work |

Field > lab. Optimize for mid-range Android on slow 4G; desktop will follow.

---

## Part 1 - LCP (Largest Contentful Paint)

LCP is usually the hero image, H1 + brand block, or a large demo preview on ForgeKit pages. Sub-2.5s requires parallel discovery of that resource + low TTFB + no font/CSS waterfall.

### 1.1 `next/image` rules for ForgeKit heroes

```tsx
// app/(marketing)/page.tsx - Server Component
import Image from 'next/image'
import hero from '@/public/marketing/hero-screenshot.webp'

export default function HomePage() {
  return (
    <Image
      src={hero}
      alt="ForgeKit screenshot API output"
      // Next.js 15: priority → eager + fetchPriority=high + <link rel=preload>
      priority
      sizes="(max-width: 768px) 100vw, 720px"
      quality={75}
      placeholder="blur"
      className="h-auto w-full"
    />
  )
}
```

**Rules:**

1. **One** `priority` image per viewport (hero or LCP preview). Never priority logos + hero + OG collage.
2. Always set accurate **`sizes`**. Wrong `sizes` preloads the wrong `w=` variant → double fetch.
3. Prefer **static imports** for LCP so blur placeholder + dimensions are automatic.
4. For remote screenshots (programmatic SEO pages), use `fill` + aspect-ratio wrapper and remote `sizes`; set `priority` only when that image is above-fold LCP.
5. AVIF/WebP: enable formats in config if not already; keep quality 70–80 for demos.

```js
// next.config.ts
images: {
  formats: ['image/avif', 'image/webp'],
  remotePatterns: [{ protocol: 'https', hostname: 'cdn.useforgekit.dev' }],
},
```

> **Note (Next.js 16+):** `priority` is deprecated in favor of `preload`. On 15, keep `priority`. If LCP varies by breakpoint, prefer `fetchPriority="high"` over preloading a hidden image.

### 1.2 Manual preload (when LCP isn’t `next/image`)

```tsx
// app/tools/screenshot/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  other: {
    // Prefer next/image priority when possible; use this for CSS background LCP only
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/marketing/tool-hero.avif"
        // @ts-expect-error imageSrcSet is valid on link
        imageSrcSet="/marketing/tool-hero.avif 1x"
        fetchPriority="high"
      />
      {children}
    </>
  )
}
```

### 1.3 Font strategy for LCP

Fonts often **are** the LCP element (large H1). Self-host with `next/font`, subset, and never load Google Fonts via `<link>` (extra RTTs). See Part 5.

### 1.4 Hero techniques for tool pages

| Pattern | Why |
|---------|-----|
| **SSR the LCP** (headline + static preview) | Don’t wait for client hydration to paint hero |
| **Cached screenshot as LCP** | Serve last-known good PNG/WebP from CDN; regenerate in background |
| **Skeleton ≠ empty** | Reserve exact aspect ratio; show low-quality placeholder, not 0-height |
| **Avoid client-only hero** | `dynamic(..., { ssr: false })` on the LCP block kills LCP |
| **Stream above-fold** | Keep marketing shell in RSC; suspend only the interactive generator below |

```tsx
import { Suspense } from 'react'
import dynamic from 'next/dynamic'

const ScreenshotTool = dynamic(() => import('@/components/tools/ScreenshotTool'), {
  loading: () => <ToolShellSkeleton />, // same dimensions as tool
})

export default function ScreenshotPage() {
  return (
    <>
      {/* LCP lives here - RSC, no client JS */}
      <h1>Website Screenshot API</h1>
      <Image src={demoPreview} alt="" priority sizes="..." />

      <Suspense fallback={<ToolShellSkeleton />}>
        <ScreenshotTool />
      </Suspense>
    </>
  )
}
```

### 1.5 LCP checklist

- [ ] Identify LCP in PSI / Performance panel (element + URL)
- [ ] Resource discovered in first HTML bytes (`priority` / preload)
- [ ] No render-blocking CSS/font ahead of LCP resource
- [ ] Image ≤ ~100–150 KB on mobile for hero
- [ ] TTFB not dominating (see Part 4)

---

## Part 2 - INP (Interaction to Next Paint)

INP measures **worst** (near-worst) interaction latency across the visit - not just the first click. Good ≤ 200 ms at p75.

### 2.1 Why tool pages fail INP

| Cause | ForgeKit example |
|-------|------------------|
| Long tasks (>50 ms) on main thread | Canvas encode, DOM clone, PDF assembly, JSON parse of large HTML |
| Sync work in click handlers | “Generate” does encode + download + analytics in one stack |
| Hydration + third-parties | GTM/Stripe competing with first click |
| Re-render storms | Controlled inputs updating a huge preview tree every keystroke |
| Large DOM presentation delay | Full-page screenshot preview in DOM |
| Layout thrashing | Read `offsetHeight` after writes in loops |

### 2.2 Fix pattern: urgent paint, then heavy work

```tsx
'use client'

import { startTransition, useState, useTransition } from 'react'

async function yieldToMain() {
  if ('scheduler' in globalThis && 'yield' in (globalThis as any).scheduler) {
    await (globalThis as any).scheduler.yield()
  } else {
    await new Promise((r) => setTimeout(r, 0))
  }
}

export function GenerateButton({ onGenerate }: { onGenerate: () => Promise<Blob> }) {
  const [pending, start] = useTransition()
  const [status, setStatus] = useState<'idle' | 'working' | 'done'>('idle')

  return (
    <button
      disabled={pending}
      onClick={() => {
        // 1) Urgent: paint feedback immediately
        setStatus('working')

        // 2) Non-urgent React updates
        start(() => {
          /* filter UI, disable panels, etc. */
        })

        // 3) Heavy work after yield / worker
        void (async () => {
          await yieldToMain()
          const blob = await onGenerate() // ideally Web Worker
          setStatus('done')
          // trigger download in a separate microtask
          await yieldToMain()
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'forgekit-output.png'
          a.click()
        })()
      }}
    >
      {status === 'working' ? 'Generating…' : 'Generate'}
    </button>
  )
}
```

### 2.3 `startTransition` / `useDeferredValue` for editors

```tsx
'use client'

import { useDeferredValue, useState, startTransition } from 'react'

export function HtmlToPdfEditor({ Preview }: { Preview: React.FC<{ html: string }> }) {
  const [html, setHtml] = useState('<h1>Hello</h1>')
  const deferredHtml = useDeferredValue(html)

  return (
    <>
      <textarea
        value={html}
        onChange={(e) => {
          const next = e.target.value
          // Keep typing urgent; preview can lag
          setHtml(next)
          startTransition(() => {
            /* optional: sync URL / analytics */
          })
        }}
      />
      <Preview html={deferredHtml} />
    </>
  )
}
```

### 2.4 Move generation off the main thread

```ts
// lib/workers/png-encode.ts
export function encodePngInWorker(bitmap: ImageBitmap): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./png-encode.worker.ts', import.meta.url))
    worker.onmessage = (e) => {
      resolve(e.data as Blob)
      worker.terminate()
    }
    worker.onerror = reject
    worker.postMessage(bitmap, [bitmap])
  })
}
```

**Prefer for ForgeKit:**

1. **Server-side generation** via API (Node Fluid Compute) for PDF/screenshot - client stays a thin form.
2. If client-side: **Web Worker** / OffscreenCanvas / cooperative yielding (`frameBudgetMs`).
3. Never run html2canvas / jsPDF / large DOM serialize on the click stack without yielding.

### 2.5 Reduce presentation delay

- Virtualize long result lists (`content-visibility: auto` + `contain-intrinsic-size`).
- Keep tool chrome DOM small; put huge previews in `<iframe sandbox>` or canvas.
- Batch DOM reads then writes (avoid thrashing).

### 2.6 INP checklist

- [ ] Click → spinner/disabled state paints in &lt;50 ms
- [ ] No task &gt;50 ms contiguous on generate path (Performance panel)
- [ ] Analytics deferred until after visual feedback
- [ ] Heavy libs dynamically imported only on tool routes
- [ ] Field RUM attributes INP to selector (Speed Insights / custom web-vitals)

---

## Part 3 - CLS (Cumulative Layout Shift)

### 3.1 Images & media

```tsx
// Always reserve space
<div className="relative aspect-[16/10] w-full">
  <Image src={shot} alt="" fill sizes="(max-width: 768px) 100vw, 800px" />
</div>

{/* Or explicit width/height */}
<Image src={shot} alt="" width={1200} height={750} />
```

- Never inject ads, banners, or cookie bars above existing content without reserved slots.
- Prefer `min-h-*` skeletons matching final tool layout.

### 3.2 Fonts

Use `next/font` + `adjustFontFallback: true` (size-adjust). Prefer `display: 'optional'` for body; `swap` + metric-matched fallback for brand display if needed (Part 5).

### 3.3 Skeleton strategies for tools

```tsx
export function ToolShellSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Match final columns exactly */}
      <div className="h-[320px] animate-pulse rounded-lg bg-zinc-200" />
      <div className="h-[320px] animate-pulse rounded-lg bg-zinc-200" />
    </div>
  )
}
```

**Rules:**

- Skeleton height === final panel height (measure once, encode as tokens).
- Don’t swap skeleton → tool if that changes form control positions mid-interaction.
- Embeds (Stripe Elements): reserve fixed height for Payment Element container.

### 3.4 CLS checklist

- [ ] All images/iframes have dimensions or aspect-ratio
- [ ] Fonts via `next/font` with fallback adjustment
- [ ] No late-loading UI above the fold without reserved space
- [ ] Tool result area has min-height before output appears

---

## Part 4 - TTFB on Vercel

TTFB feeds LCP. Good diagnostic: ≤ 800 ms; ForgeKit static hubs should be far lower.

### 4.1 Edge vs Node (2026 mental model)

| Workload | Runtime | Why |
|----------|---------|-----|
| Marketing pages, ISR tool hubs, redirects, geo flags | **Static / CDN** or lightweight Edge | Lowest latency globally |
| Auth session gates, simple rewrites | Edge Middleware | Sub-100 ms cold starts (V8 isolates) |
| Screenshot/PDF **generation**, Puppeteer/Playwright, sharp, native modules, long CPU | **Node.js + Fluid Compute** | Full Node APIs; Edge is wrong for heavy CPU |
| DB-backed SSR | Node in **region next to DB** | Avoid cross-region DB RTT |

Independent benchmarks historically show Edge ~2× warm / ~9× cold vs classic serverless for tiny handlers - but **Edge ≠ faster for PDF/screenshot**. Use Node for generation APIs.

**Fluid Compute** (default on new Vercel projects since 2025): shared instances, bytecode caching (Node 20+), pre-warming on production → fewer cold starts. Prefer it for generation APIs.

### 4.2 Regional config

Pin functions **near the database / object storage**, not “near users,” for dynamic work:

```json
// vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "regions": ["iad1"]
}
```

```ts
// app/api/screenshot/route.ts
export const runtime = 'nodejs'
export const maxDuration = 60
// App Router preferred region (when supported by your Next version):
export const preferredRegion = ['iad1']
```

Default new projects: `iad1` (Washington, D.C.). Change if Supabase/Neon/S3 lives elsewhere.

### 4.3 Rendering strategy for ForgeKit URLs

| Route type | Strategy | TTFB goal |
|------------|----------|-----------|
| `/`, pricing, docs | Static | CDN HIT |
| `/tools/screenshot`, `/pdf/html-to-pdf` | Static shell + client island | CDN HIT |
| `/screenshots/[site]` (pSEO) | ISR / `revalidate` | Cache HIT after first |
| `/api/generate` | Node Fluid | Warm &lt; few hundred ms + work time |

```ts
// app/screenshots/[site]/page.tsx
export const revalidate = 86400 // daily refresh of demo screenshot

export async function generateStaticParams() {
  return topSites.map((site) => ({ site }))
}
```

### 4.4 Cold-start hygiene

- Keep generation route bundles lean (don’t import the marketing app).
- Split “submit job” (fast 202 + queue) from “poll/download.”
- Cache CDN for public demo images (`Cache-Control: public, s-maxage=...`).
- Avoid blocking Middleware on every static asset path.

---

## Part 5 - `next/font` best practices

```tsx
// app/layout.tsx
import { Inter, Calistoga } from 'next/font/google'
import localFont from 'next/font/local'

const sans = Inter({
  subsets: ['latin'],
  display: 'optional', // best CWV: no late swap CLS; may miss font on slow first visit
  variable: '--font-sans',
  adjustFontFallback: true,
  preload: true,
})

const display = Calistoga({
  weight: '400',
  subsets: ['latin'],
  display: 'swap', // brand headline - pair with adjustFontFallback
  variable: '--font-display',
  adjustFontFallback: true,
  preload: true,
})

// Prefer one variable font over many static weights
const mono = localFont({
  src: '../fonts/ForgeMono.woff2',
  variable: '--font-mono',
  display: 'optional',
  preload: false, // only preload if above-fold
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
```

| Strategy | When |
|----------|------|
| **`optional`** | Body UI text; max LCP/CLS safety (web.dev performance choice) |
| **`swap` + `adjustFontFallback`** | Brand display where FOUT is OK but CLS must stay low |
| **`block`** | Avoid for ForgeKit marketing |
| **Variable font** | One file for weights 400–700; skip unused axes |
| **`subsets: ['latin']`** | Default; add `latin-ext` only if needed |
| **Never** | Runtime Google Fonts CSS links |

Tailwind v4 / v3: map CSS variables in theme (`font-sans: var(--font-sans)`).

---

## Part 6 - Critical CSS / Tailwind on Next.js 15

### 6.1 Reality check

App Router does **not** ship classic critical-CSS extraction (Critters is incompatible with streaming). Per-route CSS chunks still arrive as render-blocking `<link>`s by default.

### 6.2 Tailwind-specific tactics

1. **Keep the CSS small** - Tailwind purge/content paths correct; avoid huge plugin sets on marketing.
2. **`experimental.inlineCss`** - inlines CSS into `<style>` for production; removes CSS request waterfall. Officially still experimental; strong fit for **atomic CSS / Tailwind** first-load; worse for returning visitors (no separate CSS cache) and large non-atomic bundles.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    inlineCss: true, // try on marketing; measure TTFB vs FCP tradeoff
  },
}

export default nextConfig
```

3. **Avoid CSS-in-JS runtime** on tool shells.
4. **Colocate** tool-only styles with dynamically imported tool chunks so marketing CSS stays tiny.
5. Measure: if HTML bloat from inlineCss hurts TTFB on pSEO pages, leave external CSS for those routes (global flag → may need split apps or skip flag).

### 6.3 Delivery checklist

- [ ] No unused `@import` to Google Fonts in CSS
- [ ] No giant global CSS frameworks alongside Tailwind
- [ ] Critical path: HTML + font + LCP image; CSS either tiny or inlined
- [ ] Validate production build only (`inlineCss` is prod-only)

---

## Part 7 - Third-party scripts (analytics, Stripe)

### 7.1 `next/script` strategy map

| Strategy | Use | Avoid for |
|----------|-----|-----------|
| `beforeInteractive` | Rare polyfills only | Analytics, chat, A/B |
| `afterInteractive` (default) | Tag managers that must be reasonably early | Anything that can wait |
| `lazyOnload` | Chat, social embeds, non-critical analytics | Checkout when user is paying *now* |
| `worker` (experimental) | PartyTown-style off-main-thread | Don’t rely on yet for Stripe |

```tsx
// components/analytics.tsx
'use client'

import Script from 'next/script'

export function Analytics() {
  return (
    <>
      {/* Prefer @next/third-parties when using GA/GTM */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"
        strategy="lazyOnload"
      />
      <Script id="ga-init" strategy="lazyOnload">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-XXXX', { send_page_view: true });
      `}</Script>
    </>
  )
}
```

Prefer official helpers:

```tsx
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <GoogleAnalytics gaId="G-XXXX" />
      </body>
    </html>
  )
}
```

### 7.2 Stripe without killing vitals

Do **not** put Stripe.js on every page via `next/script` in root layout.

```ts
// lib/stripe.ts
import { loadStripe, type Stripe } from '@stripe/stripe-js/pure'

let stripePromise: Promise<Stripe | null> | undefined

export function getStripe() {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
  }
  return stripePromise
}
```

```tsx
// app/(billing)/checkout/page.tsx - only this route loads Stripe
'use client'

import { useEffect, useState } from 'react'
import type { Stripe } from '@stripe/stripe-js'
import { getStripe } from '@/lib/stripe'

export default function CheckoutPage() {
  const [stripe, setStripe] = useState<Stripe | null>(null)

  useEffect(() => {
    void getStripe().then(setStripe)
  }, [])

  // Reserve height to protect CLS while Elements mounts
  return <div className="min-h-[480px]">{/* Elements */}</div>
}
```

**Tradeoff:** `/pure` delays fraud signals until `loadStripe` runs - acceptable if checkout is a dedicated route; call as soon as checkout mounts (not on button click) to hide latency.

### 7.3 Script rules for ForgeKit

- [ ] No third parties on static pSEO pages if possible
- [ ] Consent mode: load marketing tags after consent (`lazyOnload`)
- [ ] Never `beforeInteractive` for analytics
- [ ] Yield before `dataLayer.push` storms on INP-critical clicks

---

## Part 8 - Realistic “on fire” targets (90+ mobile Lighthouse)

### 8.1 Lab vs field

- **Lighthouse Performance 90+** = weighted blend of FCP, SI, LCP, TBT, CLS. **INP is not in the score.** TBT is the lab proxy for responsiveness.
- **Google ranking** = field LCP/INP/CLS only (CrUX).
- A 95 Lighthouse with failing CrUX INP still fails page experience.

### 8.2 Practical lab budgets (mobile throttling)

| Lab metric | “On fire” | Notes |
|------------|-----------|-------|
| Performance score | 90–100 | Expect 85–92 on tool pages with necessary JS |
| LCP | ≤ 2.0 s | Headroom under 2.5 field |
| TBT | ≤ 150–200 ms | Correlate with INP risk |
| CLS | ≤ 0.05 | Lab + field |
| Speed Index | ≤ 3.0 s | |
| JS unused | Minimize | Dynamic import tools |

### 8.3 Per surface expectations

| Surface | Field CWV | Lighthouse mobile |
|---------|-----------|-------------------|
| Marketing / blog / pSEO | All green, LCP often &lt;1.5s | 95–100 achievable |
| Tool shell (before generate) | All green | 90–95 |
| During/after heavy generate | INP protected by workers | Lab won’t simulate generate well - use RUM |

---

## Part 9 - Measuring

### 9.1 Stack

| Tool | Role |
|------|------|
| **CrUX / PSI field** | Source of truth for SEO |
| **Search Console → CWV** | URL-group regressions |
| **Vercel Speed Insights** | Per-route RUM on Vercel; RES + CWV breakdowns |
| **`web-vitals` / `useReportWebVitals`** | Custom attribution → your analytics |
| **Lighthouse / WPT** | Pre-merge diagnostics |

### 9.2 Speed Insights (Next.js App Router)

```bash
npm i @vercel/speed-insights
```

```tsx
// app/layout.tsx
import { SpeedInsights } from '@vercel/speed-insights/next'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SpeedInsights />
      </body>
    </html>
  )
}
```

### 9.3 `useReportWebVitals` + attribution

```tsx
// components/web-vitals.tsx
'use client'

import { useReportWebVitals } from 'next/web-vitals'

export function WebVitals() {
  useReportWebVitals((metric) => {
    const body = JSON.stringify({
      name: metric.name,
      value: metric.value,
      id: metric.id,
      rating: metric.rating,
      navigationType: metric.navigationType,
      // attribution when using web-vitals attribution build
    })

    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/vitals', body)
    } else {
      fetch('/api/vitals', { method: 'POST', body, keepalive: true })
    }
  })

  return null
}
```

For debug attribution (LCP element, INP event target), use the `web-vitals` package directly with attribution build in a client effect - wire route + tool name as dimensions.

### 9.4 What to watch weekly

1. Speed Insights Kanban: worst routes (tool pages first).
2. CrUX mobile p75 for `/tools/*` vs `/screenshots/*`.
3. Lab CI on PR for marketing templates only (tool pages need RUM).

---

## Part 10 - Heavy tool pages (screenshot / PDF generators)

### 10.1 Architecture that stays fast

```
┌─────────────────────────────────────────┐
│  RSC shell (LCP: title + cached preview)│  ← static / ISR
├─────────────────────────────────────────┤
│  Client island: form controls only      │  ← small JS
├─────────────────────────────────────────┤
│  Generate → POST /api/jobs              │  ← Node Fluid
│           → poll / websocket            │
│           → CDN URL for result          │  ← next/image or <a download>
└─────────────────────────────────────────┘
```

**Client-side generation** only for privacy-sensitive / offline demos; still use workers + yield.

### 10.2 Code-splitting the tool

```tsx
// app/tools/pdf/page.tsx
import dynamic from 'next/dynamic'

const PdfTool = dynamic(() => import('@/components/tools/PdfTool'), {
  ssr: false, // OK: below LCP shell
  loading: () => <ToolShellSkeleton />,
})

export default function Page() {
  return (
    <main>
      <HeroRSC /> {/* LCP */}
      <PdfTool />
    </main>
  )
}
```

Inside `PdfTool`, dynamically import jsPDF / pdf-lib only on first Generate:

```ts
async function buildPdf(data: Doc) {
  const { PDFDocument } = await import('pdf-lib')
  // ...
}
```

### 10.3 Interaction contract

1. Click Generate → immediate pending UI (INP).
2. `scheduler.yield()` or worker start.
3. Progress events (don’t block paint).
4. Result into reserved `aspect-ratio` frame (CLS).
5. Fire analytics `lazy` after result paint.

### 10.4 Preview performance

- Show **server-cached** sample output as LCP; don’t wait for live capture.
- Live capture: stream progress; replace placeholder with `next/image` when CDN URL ready.
- Cap preview resolution on mobile (`sizes`, max width 800).
- For DOM screenshot demos: prefer iframe sandbox + cooperative capture; avoid locking main thread.

### 10.5 API route sketch

```ts
// app/api/screenshot/route.ts
export const runtime = 'nodejs'
export const preferredRegion = ['iad1']
export const maxDuration = 60

export async function POST(req: Request) {
  const { url } = await req.json()
  // Enqueue or run capture with sharp/playwright
  // Return { id } quickly when possible; or stream
  return Response.json({ id: '...' }, { status: 202 })
}
```

### 10.6 Tool-page CWV definition of done

- [ ] LCP element is static/ISR media, not “first live render”
- [ ] Total client JS before interaction &lt; budget; heavy libs on demand
- [ ] Generate path: feedback &lt;50 ms; work off-thread or on server
- [ ] Result area reserved; CLS unchanged on result
- [ ] Stripe/analytics absent from pSEO variants of the same template
- [ ] RUM shows tool route INP ≤ 200 ms p75 on mobile

---

## ForgeKit implementation order (P0 → P2)

| Priority | Work | CWV impact |
|----------|------|------------|
| **P0** | `next/font` + hero `priority` + image `sizes` | LCP, CLS |
| **P0** | Static/ISR shells for all `/tools/*` and pSEO | LCP, TTFB |
| **P0** | Defer analytics (`lazyOnload` / third-parties); Stripe `/pure` on checkout only | INP, TBT |
| **P1** | Dynamic import tool islands; server-side generate APIs on Fluid Node | INP, LCP |
| **P1** | Speed Insights + GSC monitoring | Feedback loop |
| **P1** | Skeletons with locked dimensions | CLS |
| **P2** | `experimental.inlineCss` A/B on marketing | FCP/LCP |
| **P2** | Workers for any remaining client encode | INP |
| **P2** | Attribution RUM (element selectors) | Debug speed |

---

## Quick reference - copy/paste defaults

```ts
// next.config.ts (ForgeKit baseline)
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.useforgekit.dev' }],
  },
  experimental: {
    // optional: enable after measuring HTML size on pSEO pages
    // inlineCss: true,
  },
}

export default nextConfig
```

```json
// vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "regions": ["iad1"]
}
```

---

## Sources (2025–2026)

- [web.dev - Optimize LCP](https://web.dev/articles/optimize-lcp)
- [web.dev - Optimize INP](https://web.dev/articles/optimize-inp)
- [web.dev - Font best practices](https://web.dev/articles/font-best-practices)
- [Next.js - `inlineCss`](https://nextjs.org/docs/app/api-reference/config/next-config-js/inlineCss)
- [Next.js - Scripts / `@next/third-parties`](https://nextjs.org/docs/app/guides/scripts)
- [Vercel - Fluid Compute](https://vercel.com/docs/fluid-compute)
- [Vercel - Function regions](https://vercel.com/docs/functions/configuring-functions/region)
- [Vercel - Speed Insights](https://vercel.com/docs/speed-insights)
- [Vercel - How CWV affect SEO](https://vercel.com/blog/how-core-web-vitals-affect-seo)
- [Stripe.js - `loadStripe` /pure](https://github.com/stripe/stripe-js)

---

*Playbook aligned with ForgeKit surfaces in [Programmatic SEO](./programmatic-seo-playbook.md) and [Growth Loops](./growth-loops-playbook.md): tool hubs, screenshot/PDF generators, and high-volume pSEO pages must ship a fast static shell and push heavy work to Node Fluid or workers.*
