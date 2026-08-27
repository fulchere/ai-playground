import { mcpServerCardResponse } from "@/lib/mcp/server-card";

/** SEP-2127 forward-compat alias for server-card discovery. */
export async function GET() {
  return mcpServerCardResponse();
}

export async function HEAD() {
  return mcpServerCardResponse();
}
