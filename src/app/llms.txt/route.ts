const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

const LLMS_TXT = `# ForgeKit

> Developer utility API platform for screenshots, PDFs, OG images, QR codes, link previews, and JSON validation.

ForgeKit provides REST APIs, web tools, and an MCP server for AI agents.

## APIs

- Screenshot: POST ${APP_URL}/api/v1/screenshot
- PDF: POST ${APP_URL}/api/v1/pdf
- OG Image: GET/POST ${APP_URL}/api/v1/og
- QR Code: GET/POST ${APP_URL}/api/v1/qr
- Link Preview: GET/POST ${APP_URL}/api/v1/link-preview
- JSON Validate: POST ${APP_URL}/api/v1/json/validate

## Auth

API key via Authorization: Bearer fk_live_... header.

## Agent Access

- MCP: ${APP_URL}/mcp
- OpenAPI: ${APP_URL}/openapi.json
- Auth.md: ${APP_URL}/auth.md
- API catalog: ${APP_URL}/.well-known/api-catalog
- Agent manifest: ${APP_URL}/.well-known/agent.json
- Markdown: send Accept: text/markdown on any public page URL

## Pricing

Free tier: 250 credits/mo. Paid from $19/mo. See ${APP_URL}/#pricing

## x402 (Agent Payments)

QR and OG accept HTTP 402 / x402 (USDC on Base, network eip155:8453).
Unauthenticated calls return payment requirements; settle with PAYMENT-SIGNATURE.
Prices: QR $0.001 | OG $0.003. API keys still work for credit metering.
`;

export async function GET() {
  return new Response(LLMS_TXT, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
