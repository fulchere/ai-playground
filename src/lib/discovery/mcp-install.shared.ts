import { APP_URL } from "@/lib/seo/constants";

/** Shared MCP remote config for docs and forgekit-agent-plugin. */
export const FORGEKIT_MCP_REMOTE = {
  url: `${APP_URL}/mcp`,
  headers: {
    Authorization: "Bearer ${FORGEKIT_API_KEY}",
  },
} as const;

/** Client-safe MCP install metadata (no Node Buffer APIs). */
export const MCP_INSTALL_SHARED = {
  registryName: "dev.useforgekit/forgekit",
  mcpUrl: `${APP_URL}/mcp`,
  serverCard: `${APP_URL}/.well-known/mcp/server-card.json`,
  agentJson: `${APP_URL}/.well-known/agent.json`,
  smitheryUrl: "https://smithery.ai/servers/@fulcherethan/forgekit",
  glamaUrl: "https://glama.ai/mcp/connectors",
  claudeCodeToml: `[mcp_servers.forgekit]
type = "http"
url = "${APP_URL}/mcp"
headers = { Authorization = "Bearer $FORGEKIT_API_KEY" }`,
  vscodeNote:
    "In VS Code / Copilot: open MCP panel → Add server → search Official Registry for dev.useforgekit/forgekit (after registry publish).",
} as const;
