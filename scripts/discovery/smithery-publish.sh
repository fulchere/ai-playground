#!/usr/bin/env bash
# Smithery MCP publish — run after: npm run discovery:smithery-auth
set -euo pipefail
cd "$(dirname "$0")/../.."
npx smithery mcp publish "https://useforgekit.dev/mcp" -n "fulcherethan/forgekit"
