# Agent Ship Verification — implementation shipped

**Date:** 2026-09-02  
**Plan:** Agent Ship Verification Implementation (Sep 2026)

## Shipped

### Security (P0)
- SSRF hardening: `resolveSafeUrl()` + `safeFetch()` with DNS validation, connection pinning (undici), redirect revalidation
- `og:image` fetch in ship-verify now guarded
- Target scan rate limit: 60/hr per IP (`checkScanRateLimit`)
- Idempotency key scoped per `user_id` (migration `20260902200000_idempotency_key_scope.sql`)
- CI: `npm run check:safe-fetch`

### Product
- `POST /api/v1/ship-bundle` — sync pack + liveAudit + certificate ($0.003 / 1.5 credits)
- `POST /api/v1/ship-bundle-premium` — bundle + async screenshot job ($0.005 / 2.5 credits)
- `POST /api/v2/ship-verify` — 6-category v2 rubric (site-type-aware, CrUX, llms.txt v2)
- v1 ship-verify frozen; `maxDuration` 30→45

### MCP & x402
- Tool descriptions: `forgekit_*` names, annotations, return-value docs, `oneOf` constraints
- x402 MCP transport for paid tools (`src/lib/mcp/x402-tools.ts`) — direct lib calls, no double-billing
- Legacy tool aliases preserved (`ship_pack` → `forgekit_ship_pack`)
- `X-ForgeKit-Origin: mcp` on internal MCP→REST calls; `client_origin` on usage/x402 events
- Bazaar discovery schemas enriched; settle script covers all 11 routes
- `@x402/*` bumped to ^2.24.0; `EXTENSION-RESPONSES` CORS header

### Analytics & legal
- AI crawler visits logged server-side (`device_type: ai-crawler`)
- Post-signup attribution survey on `/dashboard`
- ToS: scanning disclaimer, indemnification, liability cap
- Privacy: 30-day scan metadata retention

### Ops docs
- [ship-verify-implementation-plan.md](../ops/ship-verify-implementation-plan.md) — Day 30/60/90 framework
- [mcp-registry-publish-checklist.md](../ops/mcp-registry-publish-checklist.md)
- [monetization-agent-ship-verification.md](../todo/monetization-agent-ship-verification.md) — corrected competitive framing

## Manual ops (not automated)

- [x] CDP API keys in Vercel prod (`CDP_API_KEY_ID`, `CDP_API_KEY_SECRET`) — [cdp-bazaar-indexing.md](./cdp-bazaar-indexing.md)
- [x] `npm run discovery:settle-bazaar` on prod — 11/11 indexed 2026-09-04
- [ ] MCP Registry DNS TXT + `mcp-publisher publish`
- [ ] Directory fan-out (Smithery, Glama, mcp.so, Cline)

## Verification

```bash
npm run typecheck
npm run check:safe-fetch
curl -s localhost:3000/.well-known/mcp/server-card.json | jq '.tools | length'  # 14
```
