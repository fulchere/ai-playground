# G2 listing checklist

Manual ops for Phase 0D entity profiles. Full runbook: [entity-profiles-checklist.md](./entity-profiles-checklist.md).

## Pre-flight

- [ ] **Privacy policy page** at `/privacy` (G2 reviewers check this - blocker)
- [ ] Route `ops@useforgekit.dev` → `forgekitagentic@agentmail.to` for domain verification emails
- [ ] Logo exports: 400px PNG (G2), SVG grid logo for G2 Grids, banner 1260×240

## Claim profile

- [x] Submitted and **approved** 2026-08-29 - G2 assigning categories; direct profile link via email

1. Go to https://www.g2.com/products/new
2. Product name: **ForgeKit**
3. Category: Developer Tools → API Management (or closest match)
4. Website: https://useforgekit.dev
5. Logo: use brand assets from marketing site

## Profile content

**Tagline:** Utility APIs for developers - screenshots, PDFs, OG images, QR codes

**Description (150–300 words):** Pull from homepage + `/docs`. Mention:
- Free tier (1,000 credits at signup)
- MCP server at `/mcp`
- x402 USDC payments on Base
- Stripe billing for subscriptions

**Screenshots:** Dashboard, docs playground, sample API output (OG/QR)

**Pricing:** Link to https://useforgekit.dev/#pricing

## Review collection

- [x] "Review us on G2" link on `/docs` (points to G2 reviews URL - update href after claim)
- [ ] After velocity emails live: ask first 5–10 upgraders for reviews
- [ ] **Defer paid G2/Capterra tiers** until ≥70% indexation + 20 organic reviews

## G2 Digital Markets (separate from G2.com)

G2 and G2 Digital Markets use **separate accounts and review pools**. After G2 claim, also submit at [app.g2digitalmarkets.com/get-listed/start](https://app.g2digitalmarkets.com/get-listed/start). Listing publishes on **Capterra first**; add GetApp and Software Advice from the same vendor cabinet later.

## Post-claim

Update G2 review URL in `src/app/docs/page.tsx` if slug differs from `forgekit`.
