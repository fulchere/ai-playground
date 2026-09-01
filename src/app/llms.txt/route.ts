import { SIGNUP_CREDITS_LINE, PACK_SUMMARY, PAYG_HEADLINE } from "@/lib/marketing/billing-copy";
import { X402_PRICES } from "@/lib/x402/prices";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

const LLMS_TXT = `# ForgeKit

> Curated agent media + shipping utilities (screenshots, PDFs, OG, QR, link previews, JSON validation, ShipPack/ShipVerify, deterministic compute).

ForgeKit provides REST APIs, web tools, and an MCP server for AI agents.
Dual billing: API key credits **or** x402 USDC on Base (eip155:8453).

## APIs

- Screenshot (URL or HTML → image): POST ${APP_URL}/api/v1/screenshot
- PDF (URL or HTML → PDF): POST ${APP_URL}/api/v1/pdf
- OG Image: GET/POST ${APP_URL}/api/v1/og
- QR Code: GET/POST ${APP_URL}/api/v1/qr
- QR Decode: POST ${APP_URL}/api/v1/qr/decode
- Link Preview: GET/POST ${APP_URL}/api/v1/link-preview
- JSON Validate: POST ${APP_URL}/api/v1/json/validate
- ShipPack (robots/sitemap/llms/manifest): POST ${APP_URL}/api/v1/ship-pack
- ShipVerify (post-ship gate): POST ${APP_URL}/api/v1/ship-verify
- Money allocate: POST ${APP_URL}/api/v1/compute/money/allocate
- Business days: POST ${APP_URL}/api/v1/compute/business-days

## Auth

API key via Authorization: Bearer fk_live_... header.
Or pay per call with x402 (no account).

## Agent Access

- MCP: ${APP_URL}/mcp
- OpenAPI: ${APP_URL}/openapi.json
- Auth.md: ${APP_URL}/auth.md
- API catalog: ${APP_URL}/.well-known/api-catalog
- Agent manifest: ${APP_URL}/.well-known/agent.json
- Markdown: send Accept: text/markdown on any public page URL

## Pricing

Free tier: ${SIGNUP_CREDITS_LINE} Paid: ${PAYG_HEADLINE} Packs: ${PACK_SUMMARY}. See ${APP_URL}/#pricing

## x402 (Agent Payments)

Unauthenticated calls return HTTP 402 + PAYMENT-REQUIRED; settle with PAYMENT-SIGNATURE.
Prices (USDC on Base):
- QR ${X402_PRICES.qr} | OG ${X402_PRICES.og} | link-preview ${X402_PRICES.linkPreview} | json ${X402_PRICES.jsonValidate}
- screenshot ${X402_PRICES.screenshot} | pdf ${X402_PRICES.pdf}
- ship-pack ${X402_PRICES.shipPack} | ship-verify ${X402_PRICES.shipVerify}
- money/allocate ${X402_PRICES.moneyAllocate} | business-days ${X402_PRICES.businessDays} | qr/decode ${X402_PRICES.qrDecode}

## Explicit non-goals

ForgeKit does **not** offer commodity web search, generic scrape mega-catalogs, agent email/SMS identity stacks, CAPTCHA solvers, or stealth residential browsers.
`;

export async function GET() {
  return new Response(LLMS_TXT, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
