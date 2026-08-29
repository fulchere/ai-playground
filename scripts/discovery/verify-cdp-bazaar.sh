#!/usr/bin/env bash
# CDP Bazaar pre-flight and discovery poll for Phase 1 exit audit.
# Usage: ./scripts/discovery/verify-cdp-bazaar.sh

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

echo "=== CDP Bazaar verification ($BASE) ==="

echo ""
echo "x402 challenges (must be 402 without API key)"
check "POST /api/v1/og 402" \
  "curl -s -o /dev/null -w '%{http_code}' -X POST '$BASE/api/v1/og' -H 'Content-Type: application/json' -d '{\"title\":\"ForgeKit\"}'" \
  "^402$"
check "GET /api/v1/qr 402" \
  "curl -s -o /dev/null -w '%{http_code}' '$BASE/api/v1/qr?data=https://example.com'" \
  "^402$"

echo ""
echo "CDP validate (requires Bazaar settlement for found:true)"
VALIDATE=$(curl -sf -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
  -H "Content-Type: application/json" \
  -d "{\"resource\":\"$BASE/api/v1/qr?data=https://example.com\",\"method\":\"GET\"}" 2>/dev/null || echo '{}')
echo "  validate response: $VALIDATE"
if echo "$VALIDATE" | jq -e '.valid == true' >/dev/null 2>&1; then
  echo "  CDP validate valid … OK"
  PASS=$((PASS + 1))
elif echo "$VALIDATE" | jq -e '.preflight[]? | select(.check == "has_bazaar_extension" and .passed == true)' >/dev/null 2>&1; then
  echo "  bazaarExtension … OK (metadata; settlement/index may still be pending)"
  PASS=$((PASS + 1))
elif echo "$VALIDATE" | jq -e '.bazaarExtension.info != null' >/dev/null 2>&1; then
  echo "  bazaarExtension … OK (info present)"
  PASS=$((PASS + 1))
else
  echo "  bazaarExtension … FAIL (run CDP settlements — see docs/ops/x402-discovery-checklist.md)"
  FAIL=$((FAIL + 1))
fi

INDEXED=$(echo "$VALIDATE" | jq -r '.bazaarExtension.index // empty' 2>/dev/null || true)
if [[ -n "$INDEXED" && "$INDEXED" != "null" ]]; then
  echo "  bazaar index … OK ($INDEXED)"
  PASS=$((PASS + 1))
else
  echo "  bazaar index … pending (run npm run discovery:settle-bazaar after CDP keys in prod)"
  FAIL=$((FAIL + 1))
fi

echo ""
echo "Discovery search"
check "CDP discovery lists ForgeKit" \
  "curl -sf 'https://api.cdp.coinbase.com/platform/v2/x402/discovery/search?query=forgekit&limit=3' | jq '.resources | length'" \
  "^[1-9]"

echo ""
echo "=== Results: $PASS passed, $FAIL failed ==="
[[ "$FAIL" -eq 0 ]]
