# Entity profiles checklist (Phase 0D)

Manual ops for discoverability Phase 0D. Verified Aug 2026 via [Entity profiles research](https://docs.agentmail.to).

**Inbox:** Monitor `forgekitagentic@agentmail.to` (AgentMail API)  
**Related:** [g2-listing-checklist.md](./g2-listing-checklist.md), [discoverability.md](../todo/discoverability.md)

---

## Pre-flight blockers (do first)

| # | Blocker | Action | Status |
|---|---------|--------|--------|
| 1 | **Domain email routing** | Route `ops@useforgekit.dev` (or similar) → `forgekitagentic@agentmail.to` via Cloudflare Email Routing. Platforms expect `@useforgekit.dev` for domain-match verification - `@agentmail.to` alone will fail. | [ ] |
| 2 | **Privacy policy page** | G2 reviewers check for privacy policy + terms. Site footer currently has none - ship `/privacy` (and ideally `/terms`) before G2/GDM submit. | [x] |
| 3 | **Logo exports** | From `src/app/icon.svg`: PNG at 400px (G2), 512px (Crozdesk), 280px (AlternativeTo), 256px (SaaSHub). SVG grid logo for G2 Grids. | [ ] |
| 4 | **Copy kit + screenshots** | Tagline, 150–300 word description, pricing URL, dashboard/docs/OG/QR screenshots - see [g2-listing-checklist.md](./g2-listing-checklist.md) | [ ] |

---

## Important corrections (Aug 2026 research)

- **G2 ≠ G2 Digital Markets** - separate logins, separate review pools. G2 reviews do not appear on Capterra.
- **GDM syndication** - one vendor cabinet, but **Capterra publishes first**. Add GetApp and Software Advice later from the same cabinet.
- **AlternativeTo free queue** - months. **$5 priority** = 1–2 business days (does not guarantee approval).
- **AlternativeTo URL** - use user menu → **Suggest new application**; `/manage/new/` returns 404.
- **Positioning** - lead with "developer utility API platform" (MCP, x402, managed APIs). Avoid "collection of online tools" / QR generator framing (auto-decline risk per AlternativeTo FAQ).

---

## Ordered execution (~4 hours submit batch)

| # | Platform | Submit URL | Submit time | Goes live | Status |
|---|----------|-----------|-------------|-----------|--------|
| 1 | Crunchbase | [crunchbase.com](https://www.crunchbase.com) → Create Profile → Organization | 20 min | Same day | [ ] |
| 2 | Wellfound | [wellfound.com/onboarding/recruit](https://wellfound.com/onboarding/recruit) | 15 min | Same day (new profile) | [ ] |
| 3 | SaaSHub | [saashub.com/forgekit](https://www.saashub.com/forgekit) | 20 min | 1–7 days | [x] submitted 2026-08-29 - pending approval |
| 4 | StackShare | [stackshare.io/tools/new](https://stackshare.io/tools/new) | 15 min | 1–3 days | [ ] |
| 5 | Crozdesk | [vendor.revleads.com/user/signup](https://vendor.revleads.com/user/signup) | 40 min | 2–5 days | [ ] |
| 6 | G2 | [g2.com/products/new](https://www.g2.com/products/new) | 75 min | 4–8 biz days | [x] approved 2026-08-29 |
| 7 | G2 Digital Markets | [app.g2digitalmarkets.com/get-listed/start](https://app.g2digitalmarkets.com/get-listed/start) | 55 min | ~1–2 weeks (Capterra first) | [ ] |
| 8 | AlternativeTo | [alternativeto.net/manage-item/](https://alternativeto.net/manage-item/) | 25 min | Months (free) / 1–2 days ($5) | [x] submitted 2026-08-29 |
| 9 | Wikidata | [wikidata.org](https://www.wikidata.org) - after Crunchbase + G2 URLs exist | 45 min | Same day create; community moderation | [ ] defer |

---

## Platform notes

### 1. Crunchbase
- Search "ForgeKit" first to avoid duplicate
- Requires social auth (Google/LinkedIn) to edit
- Verify with `@useforgekit.dev` email → link in AgentMail inbox

### 2. Wellfound
- Disambiguate from unrelated ForgeKit projects (forgekit.build, forgekit-core)
- Community profile claim via `talent@wellfound.com` if one exists

### 3. SaaSHub
- **List competitors** (Cloudinary, imgix, Bannerbear, ScreenshotOne) - empty = bottom of queue
- Optional Priority+ $75 one-time (free tier fine)

### 4. StackShare
- Category: API Tools
- Verify via `@useforgekit.dev` email or GitHub repo

### 5. Crozdesk
- Two-stage: vendor application (1–3 days) → portal listing (~48 hr review)
- 175-char description required on application

### 6. G2
- Requirements: B2B, not alpha/beta, live site with pricing + **privacy policy**
- Use `@useforgekit.dev` email (Gmail commonly rejected)
- Alt entry: [sell.g2.com/create-a-profile](https://sell.g2.com/create-a-profile) - check "serve as admin" to skip separate claim
- Update review URL in `src/app/docs/page.tsx` after slug confirmed

### 7. G2 Digital Markets (Capterra / GetApp / Software Advice)
- **Separate account** from G2.com
- Approved listing publishes on **Capterra first**; extend to GetApp/SA from cabinet later
- Support: `listings@g2digitalmarkets.com`

### 8. AlternativeTo
- Comparison targets: Cloudinary, imgix, Bannerbear, QuickChart, ScreenshotOne, Urlbox
- Also suggest ForgeKit as alternative on competitor pages (Contribute → Suggest Alternatives)
- Icon: 280×280+ PNG/SVG; license: Freemium; platform: Web
- **$5 priority** recommended if needed within Phase 0 window

### 9. Wikidata (defer)
- Label: `ForgeKit`; description: `developer utility API platform for screenshots, PDFs, OG images, and QR codes`
- References: Crunchbase + G2/Capterra URLs (not sole reliance on own site)
- Requires autoconfirmed account (~4 days / 50 edits) or permission request

---

## Listing copy wedge (all platforms)

> **ForgeKit** - Developer utility API platform: managed screenshots, PDF generation, OG images, QR codes, link previews, and JSON validation. Agent-native via MCP server and x402 USDC micropayments on Base.

---

## Post-listing: `sameAs[]` URLs

Wire into Organization schema once live:

```
https://useforgekit.dev
https://www.crunchbase.com/organization/forgekit
https://wellfound.com/company/forgekit
https://www.g2.com/products/forgekit
https://www.capterra.com/p/forgekit
https://alternativeto.net/software/forgekit
https://stackshare.io/forgekit
https://www.saashub.com/forgekit
https://crozdesk.com/software/forgekit
https://www.wikidata.org/wiki/Q[TBD]
```

---

## Defer policy (unchanged)

- **Paid G2/Capterra tiers** - defer until ≥70% indexation + 20 organic reviews ([growth-and-conversion.md](../todo/growth-and-conversion.md))
