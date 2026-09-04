# Phase 1 exit audit scorecard

Run before Show HN planning (Phase 4). All items must pass.

**When:** End of Week 2  
**Script:** `./scripts/discovery/verify-phase1-gates.sh`

---

## P0 listings (must be live)

| # | Criterion | Command / check | Pass |
|---|-----------|-----------------|------|
| 1 | Official MCP Registry | `curl -s 'https://registry.modelcontextprotocol.io/v0.1/servers?search=dev.useforgekit%2Fforgekit' \| jq -r '.servers[0].name'` → `dev.useforgekit/forgekit` | [x] |
| 2 | Smithery - 11 tools | Visit Smithery listing; tools count = 11 | [x] |
| 3 | Smithery config-schema | API key field maps to Authorization | [x] |
| 4 | Glama - Healthy | Glama dashboard status Healthy | [x] |
| 5 | Glama - claimed | glama.json email verified | [x] |
| 6 | cursor.directory - safe | Scan status `safe` | [x] |

---

## P1 submissions

| # | Criterion | Pass |
|---|-----------|------|
| 7 | AgentNDX submitted or live | [x] |
| 8 | x402-list submitted or auto-imported | [x] |
| 9 | ≥2 secondary MCP dirs (mcp.so, MCP Server Hub, PulseMCP) | [x] |

---

## Engineering + content

| # | Criterion | Pass |
|---|-----------|------|
| 10 | `forgekit-agent-plugin` public + v1.0.0 tag | [x] |
| 11 | `/docs` MCP install snippets (Cursor, Claude, VS Code) | [x] |
| 12 | `/.well-known/glama.json` 200 | [x] |
| 13 | isitagentready ≥ Level 4 | [x] |
| 14 | CDP Bazaar indexed (QR + OG) | [x] all 11 routes 2026-09-04 — [cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md) |

---

## Ops hygiene

| # | Criterion | Pass |
|---|-----------|------|
| 15 | Zero pending verification emails in AgentMail | [x] |
| 16 | Weekly metrics baseline logged | [x] |
| 17 | Entity batch minimum (G2 + AlternativeTo + SaaSHub) submitted | [x] |

---

## isitagentready scan

```bash
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}' | jq '.level, .checks.contentAccessibility.markdownNegotiation'
```

Target: `level >= 4`, `markdownNegotiation.status == "pass"`

---

## Metrics baseline (Week 2)

| Metric | W1 | W2 |
|--------|----|----|
| P0 listings live with tools visible | /3 | 3/3 |
| P1 listings submitted | | x402-list, MCP Server Hub |
| Smithery quality score | | ≥80 (polished Aug 28) |
| Pending verification emails | 0 | TBD |

---

## Sign-off

When all P0 + engineering items pass → see [discoverability-phase1.md](../done/discoverability-phase1.md).

**P0 listings are live (3/3 with 11 tools).** CDP Bazaar indexed (11/11). Phase 1 ops leftovers closed 2026-09-04: Web Analytics live; `VERCEL_AUTOMATION_BYPASS_SECRET` on Production; markdown L4 + `./scripts/discovery/verify-phase1-gates.sh` green. Show HN: [show-hn-draft.md](./show-hn-draft.md).
