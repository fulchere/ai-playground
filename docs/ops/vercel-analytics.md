# Vercel Web Analytics

The `@vercel/analytics` SDK is mounted in `src/app/layout.tsx` via `<Analytics />` from `@vercel/analytics/next` (Vercel’s recommended App Router setup). Custom events use `trackGrowthEvent()` in `src/lib/analytics/events.ts`. Analytics only records data after enabling in the Vercel project dashboard.

---

## Enable (one-time)

1. Open [Vercel Dashboard](https://vercel.com) → **ai-playground** project
2. **Analytics** tab → **Enable Web Analytics**
3. Redeploy not required - SDK is already in production builds

---

## Verify

After 24h of traffic:

```bash
# Via Vercel MCP or dashboard → Analytics → Visitors
```

First-party visit tracking (`pseo_path_visits`) continues via `ToolsAwareVisitTracker` regardless of Vercel Analytics.

---

## Status

- [x] `<Analytics />` in `src/app/layout.tsx`
- [x] Web Analytics enabled in Vercel dashboard (`useforgekit.dev` - verified 2026-08-29, production traffic recording)
- [x] Re-confirmed 2026-09-04 via MCP: 68 visitors / 364 pageviews (2026-08-26 → 2026-09-05)
