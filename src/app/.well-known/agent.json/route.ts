import { X402_PRICES } from "@/lib/x402/prices";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

export async function GET() {
  return Response.json({
    name: "ForgeKit",
    description:
      "Curated agent media + shipping utilities: screenshots, PDFs, OG, QR, link preview, JSON validate, ShipPack/ShipVerify, and deterministic compute.",
    url: APP_URL,
    version: "1.1.0",
    capabilities: [
      "screenshot",
      "pdf",
      "og-image",
      "qr-code",
      "qr-decode",
      "link-preview",
      "json-validate",
      "ship-pack",
      "ship-verify",
      "money-allocate",
      "business-days",
    ],
    authentication: {
      type: "api_key",
      header: "Authorization",
      format: "Bearer fk_live_...",
      auth_md: `${APP_URL}/auth.md`,
    },
    x402: {
      enabled: true,
      network: "eip155:8453",
      currency: "USDC",
      endpoints: {
        "/api/v1/qr": { price: X402_PRICES.qr, currency: "USDC", network: "eip155:8453" },
        "/api/v1/og": { price: X402_PRICES.og, currency: "USDC", network: "eip155:8453" },
        "/api/v1/link-preview": {
          price: X402_PRICES.linkPreview,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/json/validate": {
          price: X402_PRICES.jsonValidate,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/screenshot": {
          price: X402_PRICES.screenshot,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/pdf": { price: X402_PRICES.pdf, currency: "USDC", network: "eip155:8453" },
        "/api/v1/ship-pack": {
          price: X402_PRICES.shipPack,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/ship-verify": {
          price: X402_PRICES.shipVerify,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/compute/money/allocate": {
          price: X402_PRICES.moneyAllocate,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/compute/business-days": {
          price: X402_PRICES.businessDays,
          currency: "USDC",
          network: "eip155:8453",
        },
        "/api/v1/qr/decode": {
          price: X402_PRICES.qrDecode,
          currency: "USDC",
          network: "eip155:8453",
        },
      },
    },
    mcp: `${APP_URL}/mcp`,
    openapi: `${APP_URL}/openapi.json`,
    pricing: `${APP_URL}/#pricing`,
    docs: `${APP_URL}/docs`,
  });
}
