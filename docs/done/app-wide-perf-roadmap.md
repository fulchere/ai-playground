# App-wide page load performance roadmap

Shipped the phased performance roadmap: scoped proxy auth, deferred global client shell, homepage/docs/pSEO streaming, hub prefetch tuning, Next config upgrades, admin chart code-splitting, CLS fixes, error boundaries, and Web Vitals reporting.

## What shipped

### P0 - Production & TTFB
- **base64url hotfix:** Split `mcp-install` into shared/server modules; homepage passes `cursorDeeplink` from RSC.
- **Proxy auth scoping:** `needsSessionCheck()` limits Supabase `getUser()` to `/dashboard`, `/login`, `/signup`, `/auth`.
- **Header auth island:** `SiteHeaderAuthLazy` defers Supabase client from initial header bundle.

### P1 - Global JS & homepage
- **LazyMotion** in `MotionProvider`; motion skipped on `/tools/*`, `/docs`, `/dashboard`.
- **Homepage islands:** `HeroStatic` (RSC) + lazy `UsageCounter`, `HeroLiveCapture`, `PricingSection`.
- **Docs:** Tabbed `DocsPlaygroundTabs` + `ApiPlaygroundLazy` + `docs/loading.tsx`.

### P2 - Streaming & config
- **pSEO related links:** `RelatedLinksSection` with Suspense on all leaf pages (screenshots, integrations, comparisons, qr-codes, best-api, alternatives, pdf).
- **Hub prefetch:** `prefetch={false}` on dense link grids.
- **next.config.ts:** `partialPrefetching`, `optimizePackageImports`, `staleTimes`.
- **Deferred analytics:** `DeferredClientShell` mounts Analytics, Speed Insights, and Toaster on idle.

### P3 - Admin & CLS
- **Recharts lazy:** `GrowthUserChartsLazy`, `PseoGscChartsLazy` with skeletons.
- **CLS:** `ComparisonCta` renders stable default variant; `HeroLiveCapture` overlays live image on fixed-aspect poster.
- **Error boundaries:** Root `error.tsx`, `not-found.tsx`, `dashboard/error.tsx`.

### P4 - Measurement
- **`WebVitalsReporter`** in root layout (`useReportWebVitals`).
- **Bundle analyzer:** `npm run analyze` (sets `ANALYZE=true`).

## Verification

```bash
npm run build
npm run start
# Open / - no base64url console errors; hero poster + CTAs render immediately

npm run analyze
# Compare First Load JS for /, /docs, /dashboard/growth after changes
```

## Baseline routes for bundle analysis

| Route | Why |
|-------|-----|
| `/` | Homepage hero islands + deferred pricing |
| `/docs` | Tabbed playground lazy bundle |
| `/dashboard/growth` | Admin charts lazy-loaded Recharts |

Record analyzer output HTML paths after each major perf phase for regression tracking.
