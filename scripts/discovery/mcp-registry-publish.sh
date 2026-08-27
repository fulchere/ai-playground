#!/usr/bin/env bash
# MCP Registry publish helper (Week 0 gate #2).
# Prerequisites: mcp-publisher CLI, Ed25519 keypair, DNS TXT on useforgekit.dev
#
# Usage:
#   export MCP_REGISTRY_PRIVATE_KEY_HEX="<64-char hex private key>"
#   ./scripts/discovery/mcp-registry-publish.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SERVER_JSON="$ROOT/docs/ops/mcp-registry/server.json"
DOMAIN="${MCP_REGISTRY_DOMAIN:-useforgekit.dev}"

if ! command -v mcp-publisher >/dev/null 2>&1; then
  echo "Install mcp-publisher: https://modelcontextprotocol.io/registry/quickstart"
  exit 1
fi

if [[ -z "${MCP_REGISTRY_PRIVATE_KEY_HEX:-}" ]]; then
  echo "Set MCP_REGISTRY_PRIVATE_KEY_HEX (Ed25519 private key, hex)"
  echo ""
  echo "Generate keypair:"
  echo "  mcp-publisher keygen"
  echo ""
  echo "Add DNS TXT record:"
  echo "  useforgekit.dev. IN TXT \"v=MCPv1; k=ed25519; p=\${PUBLIC_KEY}\""
  exit 1
fi

echo "=== Validate server.json ==="
mcp-publisher validate "$SERVER_JSON"

echo ""
echo "=== Login (DNS) ==="
mcp-publisher login dns --domain="$DOMAIN" --private-key="$MCP_REGISTRY_PRIVATE_KEY_HEX"

echo ""
echo "=== Publish ==="
mcp-publisher publish "$SERVER_JSON"

echo ""
echo "=== Verify (wait 2–4h if empty) ==="
curl -s "https://registry.modelcontextprotocol.io/v0.1/servers?search=dev.useforgekit%2Fforgekit" | jq .
