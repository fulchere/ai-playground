const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

export async function GET() {
  return Response.json({
    name: "ForgeKit",
    description: "Developer utility APIs for screenshots, PDFs, OG images, QR codes, and more.",
    url: APP_URL,
    version: "1.0.0",
    capabilities: [
      "screenshot",
      "pdf",
      "og-image",
      "qr-code",
      "link-preview",
      "json-validate",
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
        "/api/v1/qr": { price: "$0.001", currency: "USDC", network: "eip155:8453" },
        "/api/v1/og": { price: "$0.003", currency: "USDC", network: "eip155:8453" },
      },
    },
    mcp: `${APP_URL}/mcp`,
    openapi: `${APP_URL}/openapi.json`,
    pricing: `${APP_URL}/#pricing`,
    docs: `${APP_URL}/docs`,
  });
}
