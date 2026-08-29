# AI crawler allowlist + GEO tracking (Phase 0E)

Verified Aug 2026 via [AI crawlers research](ce29448e-c094-45ff-907c-8c20a4a880c1).

**Current state:** `src/app/robots.ts` has `User-agent: *` → `Allow: /`. Search crawlers like `OAI-SearchBot` already inherit this. Phase 0E value = **explicit documentation + future split policies**, not fixing a current block.

---

## robots.ts changes

**Critical rule:** Bot-specific groups **replace** `*`, they don't merge. When adding explicit crawler groups, **repeat the same disallows** (`/api/`, `/dashboard`, `/auth/`).

Add a new `rules[]` entry:

```typescript
{
  userAgent: [
    "OAI-SearchBot",      // ChatGPT Search citations
    "Claude-SearchBot",   // Claude search indexing
    "PerplexityBot",      // Perplexity answers
    "bingbot",            // Bing + Microsoft Copilot (no separate CopilotBot)
    "Googlebot",          // Google Search + AI Overviews
    "Google-Extended",    // Gemini training/grounding token (no HTTP UA)
    "Amzn-SearchBot",     // Alexa / Rufus
    "Applebot",           // Siri / Spotlight
    "DuckAssistBot",      // DuckDuckGo AI answers
    "Bytespider",         // Optional - low US value; supplement with WAF if abused
  ],
  allow: "/",
  disallow: ["/api/", "/dashboard", "/auth/"],
  other: {
    "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
  },
},
```

**Token reference:**

| Token | Role |
|-------|------|
| `OAI-SearchBot` | ChatGPT Search (≠ `GPTBot` training) |
| `Claude-SearchBot` | Claude search (≠ `ClaudeBot` training) |
| `Google-Extended` | Policy token only - no HTTP traffic |
| `ChatGPT-User`, `Perplexity-User`, `Claude-User` | User-initiated; may ignore robots.txt |

**Gap in current file:** Block 2 lists `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot` but omits `OAI-SearchBot`, `Claude-SearchBot`, `bingbot` - they fall through to `*` (allowed but undocumented).

**Post-deploy:** `curl https://useforgekit.dev/robots.txt` and check Cloudflare/Vercel WAF isn't blocking AI crawlers independently.

---

## Otterly.ai setup

### Pricing correction

| Plan | Monthly | Prompts |
|------|---------|---------|
| **Lite** | $29 | **15** (not 25) |
| **Standard** | $189 | 100 |

**For 25 buyer prompts:** Standard trial, or Lite with top 15 first.

14-day free trial (no card). Add-ons: Claude engine +$29/mo on Lite.

### Setup steps

1. Sign up at [otterly.ai](https://otterly.ai)
2. Brand Report: `ForgeKit` + variations (`Forge Kit`, `useforgekit`)
3. Country: United States
4. Competitors: Urlbox, ScreenshotOne, ApiFlash, Browserless, Microlink, Bannerbear, Cloudinary, QuickChart
5. Add prompts (see list below)
6. Enable 4 base engines (ChatGPT, Google AI Overviews, Perplexity, MS Copilot)
7. GEO Audit on `/`, `/tools/screenshot`, top comparison pages
8. Wait 3–7 days for trend data

### 25 buyer prompts (Lite shortcut: run 1–15 first)

1. best screenshot API 2026
2. best website screenshot API for developers
3. screenshot API with free tier
4. screenshot API pricing comparison
5. ForgeKit vs Urlbox
6. Urlbox alternative
7. ScreenshotOne alternative
8. ApiFlash alternative
9. Browserless screenshot alternative
10. Microlink vs screenshot API
11. Cloudinary screenshot API alternative
12. best headless browser screenshot API
13. programmatic website screenshot tool
14. screenshot API for SaaS dashboards
15. screenshot API for Next.js
16. best HTML to PDF API
17. PDF generation API with free tier
18. best Open Graph image API
19. OG image generator API for developers
20. Bannerbear alternative for OG images
21. screenshot API for MCP agents
22. MCP server for website screenshots
23. agent-native screenshot API
24. x402 API screenshot tool
25. best developer utility API bundle screenshot PDF QR

---

## Free alternatives to Otterly

| Tool | Cost | Trade-off |
|------|------|-----------|
| [OneGlanse](https://github.com/tfnick/oneglanse) | Free (self-hosted) | VPS + LLM key; most accurate UI view |
| [Habibi](https://github.com/moaljumaa/habibi) | Free + OpenRouter (~cents/run) | API ≠ exact consumer UI |
| Manual spot-checks | Free | Spreadsheet; no trends |
| Google Search Console | Free | AI Overviews partial; no ChatGPT/Perplexity |

For 25 prompts without $189/mo: Habibi self-hosted (~$5–15/mo OpenRouter) or OneGlanse on a $6 VPS.

---

## Checklist

- [ ] Add explicit AI search crawler group to `robots.ts` (repeat disallows)
- [ ] Verify robots.txt after deploy
- [ ] Check WAF not blocking AI crawlers
- [ ] Start Otterly Lite (15 prompts) or Standard (25 prompts)
- [ ] Log baseline mention rate at day 0
