import { APP_URL } from "@/lib/seo/constants";
import { listMcpToolsForDiscovery } from "@/lib/mcp/tools";

export const MCP_SERVER_NAME = "dev.useforgekit/forgekit";
export const MCP_SERVER_VERSION = "1.2.0";

const CACHE_HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

export function buildMcpServerCard() {
  return {
    $schema:
      "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: "2025-06-18",
    serverInfo: {
      name: MCP_SERVER_NAME,
      title: "ForgeKit",
      version: MCP_SERVER_VERSION,
    },
    description:
      "Developer utility MCP: screenshots, PDFs, OG, QR, ShipPack, ShipVerify, Ship Bundle. x402-native paid tools.",
    websiteUrl: `${APP_URL}/docs`,
    transport: { type: "streamable-http", endpoint: "/mcp" },
    authentication: {
      required: false,
      schemes: ["bearer", "x402"],
      instructions: `API key: Authorization: Bearer fk_live_... OR x402 via _meta['x402/payment']. See ${APP_URL}/auth.md`,
    },
    tools: listMcpToolsForDiscovery(),
  };
}

export function mcpServerCardResponse(): Response {
  return Response.json(buildMcpServerCard(), {
    status: 200,
    headers: CACHE_HEADERS,
  });
}
