#!/usr/bin/env bash
# Pre-flight probes for Phase 1 directory submissions.
# Usage: ./scripts/discovery/verify-phase1-gates.sh

set -euo pipefail

BASE="${FORGEKIT_URL:-https://useforgekit.dev}"
PASS=0
FAIL=0

check() {
  local name="$1"
  local cmd="$2"
  local expect="$3"
  echo -n "  $name … "
  local out
  out=$(eval "$cmd" 2>/dev/null || true)
  if echo "$out" | grep -qE "$expect"; then
    echo "OK"
    PASS=$((PASS + 1))
  else
    echo "FAIL (got: ${out:-empty})"
    FAIL=$((FAIL + 1))
  fi
}

echo "=== ForgeKit Phase 1 pre-flight ($BASE) ==="

echo ""
echo "MCP / discovery"
check "server-card tools" \
  "curl -sf '$BASE/.well-known/mcp/server-card.json' | jq '.tools | length'" \
  "^([1-9][0-9]+|[1-9])$"
# Expect ≥11 tools (core + Evidence Packs expansion as of Sep 2026)
check "mcp initialize 401" \
  "curl -s -o /dev/null -w '%{http_code}' -X POST '$BASE/mcp' -H 'Content-Type: application/json' -d '{\"jsonrpc\":\"2.0\",\"method\":\"initialize\",\"id\":1}'" \
  "^401$"
check "glama.json" \
  "curl -sf '$BASE/.well-known/glama.json' | jq -r '.maintainers[0].email'" \
  "forgekitagentic@agentmail.to"
check "agent-skills index" \
  "curl -sf '$BASE/.well-known/agent-skills/index.json' | jq '.skills | length'" \
  "^[1-9]"

echo ""
echo "Markdown negotiation (isitagentready L3+)"
check "Accept text/markdown" \
  "curl -sI -H 'Accept: text/markdown' '$BASE/' | tr -d '\r' | grep -i '^content-type:' | awk '{print \$2}'" \
  "text/markdown"

echo ""
echo "Registry (after publish)"
check "registry search" \
  "curl -sf 'https://registry.modelcontextprotocol.io/v0.1/servers?search=dev.useforgekit%2Fforgekit' | jq -r '.servers[0].server.name // empty'" \
  "dev.useforgekit/forgekit"

echo ""
echo "=== Results: $PASS passed, $FAIL failed ==="
[[ "$FAIL" -eq 0 ]]
