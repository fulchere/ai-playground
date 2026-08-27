import { mcpServerCardResponse } from "@/lib/mcp/server-card";

export async function GET() {
  return mcpServerCardResponse();
}

export async function HEAD() {
  return mcpServerCardResponse();
}
