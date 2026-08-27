import { APP_URL } from "@/lib/seo/constants";
import { MCP_TOOLS } from "@/lib/mcp/tools";

export const MCP_SERVER_NAME = "dev.useforgekit/forgekit";
export const MCP_SERVER_VERSION = "1.1.0";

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
      "Developer utility MCP: screenshots, PDFs, OG, QR, link preview, JSON validate, ShipPack.",
    websiteUrl: `${APP_URL}/docs`,
    transport: { type: "streamable-http", endpoint: "/mcp" },
    authentication: {
      required: true,
      schemes: ["bearer"],
      instructions: `Authorization: Bearer fk_live_... OR x402 USDC. See ${APP_URL}/auth.md`,
    },
    tools: MCP_TOOLS,
  };
}

export function mcpServerCardResponse(): Response {
  return Response.json(buildMcpServerCard(), {
    status: 200,
    headers: CACHE_HEADERS,
  });
}
