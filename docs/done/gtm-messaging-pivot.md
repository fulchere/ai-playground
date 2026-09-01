# GTM messaging pivot (HN Show prep)

**Shipped:** 2026-09-01  
**Source:** HN Show monetization research + reverified GTM plan

## What shipped

Repositioned ForgeKit from MCP-first / agent-native marketing to **API-first** (screenshot + PDF without Puppeteer), with MCP and x402 as secondary conversion paths.

### Homepage & product copy

- Hero: *"Screenshot and PDF API without Puppeteer"* — [`src/components/home/HeroStatic.tsx`](../../src/components/home/HeroStatic.tsx)
- Homepage metadata aligned — [`src/app/page.tsx`](../../src/app/page.tsx)
- `README.md`, `PRODUCT.md` — API-platform lead; x402 coverage updated

### Pricing honesty

Removed phantom features not yet implemented:

- `webhooks` and `sla` fields dropped from [`src/lib/pricing.ts`](../../src/lib/pricing.ts)
- Pricing UI no longer lists webhooks, SLA, or priority queue — [`src/components/pricing/PricingSection.tsx`](../../src/components/pricing/PricingSection.tsx)
- Webhook mentions removed from screenshot/PDF pages, tool hubs, workflows, integrations, and pSEO templates

### Show HN launch draft

- Title: *Show HN: API for screenshots and PDFs without Puppeteer*
- Body: docs-first URL, MCP as install bullet, x402 as agent on-ramp
- Draft: [`docs/ops/show-hn-draft.md`](../ops/show-hn-draft.md)

## Supersedes

- [`discoverability-phase1.md`](./discoverability-phase1.md) listed "MCP-first homepage deployed" — homepage is now API-first as of this pivot.

## Verify

```bash
npm run typecheck
grep -r "webhook" src/lib/pricing.ts src/components/pricing/   # no matches
curl -sS https://useforgekit.dev/ | grep -i "without Puppeteer"  # after deploy
```

## Remaining (ops, not engineering)

- Post Show HN using [`docs/ops/show-hn-draft.md`](../ops/show-hn-draft.md) (Tue–Thu 8–10 AM PT, link `/docs`)
