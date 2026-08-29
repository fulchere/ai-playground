import "server-only";

import { base64UrlEncodeUtf8 } from "@/lib/encoding/base64url";
import { MCP_INSTALL_SHARED } from "@/lib/discovery/mcp-install.shared";

export function getCursorDeeplink(): string {
  const config = base64UrlEncodeUtf8(
    JSON.stringify({ url: MCP_INSTALL_SHARED.mcpUrl }),
  );
  return `cursor://anysphere.cursor-deeplink/mcp/install?name=forgekit&config=${config}`;
}

export const MCP_INSTALL = {
  ...MCP_INSTALL_SHARED,
  get cursorDeeplink() {
    return getCursorDeeplink();
  },
} as const;
