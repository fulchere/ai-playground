#!/usr/bin/env bash
# CI guard: ship/pack.ts must not use raw fetch() (SSRF bypass).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$ROOT/src/lib/ship/pack.ts"

if grep -E '\bfetch\(' "$TARGET" | grep -v 'safeFetch'; then
  echo "ERROR: $TARGET contains raw fetch() — use safeFetch() from @/lib/ssrf"
  exit 1
fi

echo "OK: no raw fetch() in ship/pack.ts"
