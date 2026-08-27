#!/usr/bin/env bash
# Local Browserless for screenshot/PDF dev (port 3002 to avoid Next.js on 3000).
set -euo pipefail
TOKEN="${BROWSERLESS_TOKEN:-forgekit-local-dev}"
PORT="${BROWSERLESS_PORT:-3002}"
echo "Starting Browserless on http://localhost:${PORT} (token=${TOKEN})"
exec docker run --rm -p "${PORT}:3000" \
  -e "CONCURRENT=5" \
  -e "TOKEN=${TOKEN}" \
  ghcr.io/browserless/chromium
