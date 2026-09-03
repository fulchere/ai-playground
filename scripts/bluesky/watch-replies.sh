#!/usr/bin/env bash
# Loop: poll Bluesky every 30m until first mention/reply, then wake agent.
set -euo pipefail
cd "$(dirname "$0")/../.."
INTERVAL="${BLUESKY_POLL_INTERVAL_SEC:-1800}"

while true; do
  if OUTPUT=$(node scripts/bluesky/monitor-replies.mjs --emit 2>/dev/null); then
    ESCAPED=$(printf '%s' "$OUTPUT" | python3 -c 'import json,sys; print(json.dumps(sys.stdin.read()))')
    echo "AGENT_LOOP_WAKE_bluesky-reply {\"prompt\":\"First Bluesky feedback received. Payload: ${ESCAPED}. Read thread, draft a helpful mention-only reply per docs/ops/bluesky-posting-strategy.md reply playbook. No em dashes. Post reply if straightforward, else summarize for user approval.\",\"payload\":${ESCAPED}}"
    exit 0
  fi
  sleep "$INTERVAL"
done
