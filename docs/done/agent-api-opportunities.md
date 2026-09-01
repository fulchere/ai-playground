# Agent API opportunities (media kit expansion)

**Shipped:** 2026-08-26  
**Source:** opportunity research (agent frameworks, MCP dirs, x402 catalogs, HN)

## What shipped

Extended ForgeKit as a **curated agent media + shipping kit** with dual-rail billing (API key credits **or** x402 USDC) on all product routes.

### Dual-rail x402 (todo: validate-x402-prod)

- Production already returns HTTP 402 on `/api` and `/api/v1`; `isitagentready` `commerce.x402.status === "pass"`.
- Extended `withPaidRoute` to: screenshot, PDF, link-preview, JSON validate (previously QR/OG only).
- New paid surfaces also dual-rail.

| Endpoint | Credits | x402 |
|----------|---------|------|
| `/api/v1/qr` | 0.25 | $0.001 |
| `/api/v1/og` | 0.5 | $0.003 |
| `/api/v1/link-preview` | 0.5 | $0.002 |
| `/api/v1/json/validate` | 0.5 | $0.002 |
| `/api/v1/screenshot` | 1.0 | $0.01 |
| `/api/v1/pdf` | 2.5 | $0.025 |
| `/api/v1/ship-pack` | 0.5 | $0.01 |
| `/api/v1/ship-verify` | 1.0 | $0.03 |
| `/api/v1/compute/money/allocate` | 0.25 | $0.003 |
| `/api/v1/compute/business-days` | 0.25 | $0.005 |
| `/api/v1/qr/decode` | 0.25 | $0.002 |

Prices live in [`src/lib/x402/prices.ts`](../../src/lib/x402/prices.ts).

### Tier 1 - HTML render + agent-clean screenshots

- Screenshot accepts **`url` or `html`** (HTML → image).
- Flags: `blockCookieBanners`, `blockAds`, `maxHeight`, `selector`, `device` (`desktop` | `iphone-15` | `pixel-7`).
- PDF also accepts cookie/ad block flags; Browserless wiring in [`src/lib/capture/browserless.ts`](../../src/lib/capture/browserless.ts) + [`src/lib/jobs.ts`](../../src/lib/jobs.ts).

### Tier 1 - ShipPack + ShipVerify

- `POST /api/v1/ship-pack` → robots.txt, sitemap.xml, llms.txt, ai.txt, web manifest, favicon hints.
- `POST /api/v1/ship-verify` → scored OG/robots/llms/SEO checklist JSON.

### Tier 2 - Deterministic CPU micro-APIs

- `POST /api/v1/compute/money/allocate` - largest-remainder exact split.
- `POST /api/v1/compute/business-days` - add/count with US/GB/DE/CA/AU holidays.
- `POST /api/v1/qr/decode` - image → QR payload (`jsqr` + sharp).

### Discovery / MCP

- Updated `agent.json`, `llms.txt`, OpenAPI, `/api/v1` catalog, MCP tools.

### Link preview extraction (2026-09-01)

Richer metadata parser shipped separately — see [link-preview-extraction.md](./link-preview-extraction.md).

## Explicit non-goals (keep)

ForgeKit will **not** chase:

- Commodity web search / generic scrape mega-catalogs (Exa/Firecrawl/klymax-style)
- Agent email / SMS / virtual-card identity stacks (AgentMail, AliasKit)
- CAPTCHA solvers, stealth browsers, residential proxies
- “100 APIs one MCP” bazaar wrappers
- Control-plane products (secrets vault, HITL, spend circuit-breakers) - separate product if ever

Positioning: **trusted small media/shipping kit**, not a phone book.

## Verify

```bash
# Prod x402 already passes:
curl -sS -X POST https://isitagentready.com/api/scan \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://useforgekit.dev"}'
# checks.commerce.x402.status === "pass"

# Local (with X402_PAY_TO_ADDRESS):
curl -i http://localhost:3000/api/v1/ship-pack
curl -i http://localhost:3000/api/v1/compute/money/allocate
# Expect HTTP 402 + payment-required
```

Redeploy required for new routes to appear on production.
