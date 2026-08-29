# Vercel Web Analytics

The `@vercel/analytics` SDK is mounted in `src/app/layout.tsx`. Analytics only records data after enabling in the Vercel project dashboard.

---

## Enable (one-time)

1. Open [Vercel Dashboard](https://vercel.com) → **ai-playground** project
2. **Analytics** tab → **Enable Web Analytics**
3. Redeploy not required — SDK is already in production builds

---

## Verify

After 24h of traffic:

```bash
# Via Vercel MCP or dashboard → Analytics → Visitors
```

First-party visit tracking (`pseo_path_visits`) continues via `ToolsAwareVisitTracker` regardless of Vercel Analytics.

---

## Status

- [ ] Web Analytics enabled in Vercel dashboard (manual toggle)
