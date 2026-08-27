import { APP_URL } from "@/lib/seo/constants";
import { MCP_SERVER_VERSION } from "@/lib/mcp/server-card";

const HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
};

export async function GET() {
  return Response.json(
    {
      serverInfo: { name: "ForgeKit", version: MCP_SERVER_VERSION },
      description: "Developer utility APIs for AI agents",
      url: `${APP_URL}/mcp`,
      transport: { type: "streamable-http" },
      capabilities: { tools: true },
    },
    { status: 200, headers: HEADERS },
  );
}

export async function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}
