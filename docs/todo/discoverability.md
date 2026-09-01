# Discoverability - Phase 0 (Active)

**Backlog (Phases 1–7):** [discoverability-backlog.md](./discoverability-backlog.md)  
**Plan:** [ForgeKit Discoverability Blitz](file:///Users/ethanfulcher/.cursor/plans/forgekit_discoverability_blitz_82a43470.plan.md)  
**Research verified:** Aug 27, 2026 (online + codebase audit)

Phase 0 unblocks all downstream discoverability. Do not start Phase 1 directory blitz until Phase 0 exit criteria pass.

**Engineering shipped Aug 27, 2026:** [discoverability-phase0.md](../done/discoverability-phase0.md). Post-deploy ops (CDP keys, MCP Registry DNS, entity submissions, Otterly) remain in runbooks below.

---

## Agent ops inbox (verified)

**Inbox:** `forgekitagentic@agentmail.to`  
**API key:** `AGENTMAIL_API_KEY` in `.env.local` (inbox-scoped; `message_read` + send)  
**Docs:** [AgentMail API](https://docs.agentmail.to)

Send and receive verified Aug 27, 2026. Use for directory/review verification emails (G2, Postman, MCP registries, etc.).

```bash
# Inbox ID = email address
curl -s -H "Authorization: Bearer $AGENTMAIL_API_KEY" \
  "https://api.agentmail.to/v0/inboxes/forgekitagentic%40agentmail.to/messages?limit=10"
```

---

## Already shipped (do not re-build)

| Asset | Path | Notes |
|-------|------|-------|
| API catalog (RFC 9727) | `/.well-known/api-catalog` | Linkset → OpenAPI + docs |
| Agent manifest | `/.well-known/agent.json` | Includes x402 endpoint map |
| MCP summary | `/.well-known/mcp.json` | **Wrong shape** - fails isitagentready; needs P0 fix |
| OAuth metadata | `/.well-known/oauth-*` | For future OAuth 2.1 |
| llms.txt, OpenAPI, MCP server | `/llms.txt`, `/openapi.json`, `/mcp` | Core agent discovery |
| CDP facilitator wiring | `src/lib/x402/server.ts` | Activates when `CDP_API_KEY_*` set |

---

## Phase 0A - Indexation (ops, ongoing)

Continue [indexation-week-1.md](../ops/indexation-week-1.md). Target ≥50% impression index rate before paid ads or pSEO prune.

- [ ] Weekly GSC + URL Inspection per [ops/README.md](../ops/README.md)
- [ ] Do not prune or scale paid until ≥50% indexation

---

## Phase 0B - Agent-readiness well-known URIs

**Runbook:** [well-known-uris-checklist.md](../ops/well-known-uris-checklist.md) (verified Aug 2026)

**Live baseline:** isitagentready **Level 2 (Bot-Aware)**. Target: **Level 4+**.

### P0 - MCP discovery (fastest Level 4 lift)

| Task | Status |
|------|--------|
| Ship `/.well-known/mcp/server-card.json` (static tools from `TOOLS` array + auth schema) | [ ] |
| Fix `/.well-known/mcp.json` shape (`serverInfo.name`, not `mcpServers` wrapper) | [ ] |
| MCP `/mcp` returns **401** (not 403) on unauthenticated probe | [ ] |

**Probe order (isitagentready):** `server-card.json` → `server-cards.json` → `mcp.json`

### P1 - Remaining endpoints

| Endpoint | Spec | Status |
|----------|------|--------|
| `/.well-known/agent-skills/index.json` + SKILL.md artifacts | [Agent Skills v0.2](https://github.com/cloudflare/agent-skills-discovery-rfc) | [ ] |
| `/.well-known/x402.json` + `/.well-known/x402` | Community scanner manifest (≠ `agent.json` x402 block) | [ ] |
| api-catalog MCP linkset entry | Optional cross-discovery | [ ] |

### P2 - MCP Registry (ops)

Namespace `dev.useforgekit/forgekit` via DNS TXT on `useforgekit.dev`. Remote-only - `remotes` in `server.json`, no npm package.

- [ ] `server.json` in repo + DNS TXT + `mcp-publisher publish`
- [ ] Optional: `/mcp/server-card` + `/.well-known/mcp/catalog.json` (SEP-2127 forward-compat)
- [ ] Fix oauth PRM `resource` field for isitagentready

### Corrections from research

- `api-catalog` **passing** - no build required (optional MCP linkset entry only)
- **Three coexisting MCP paths:** SEP-1649 `server-card.json` (aggregators now), lightweight `mcp.json` (fallback), SEP-2127 `/mcp/server-card` (forward-compat)
- `x402.json` does **not** index CDP Bazaar - that's Phase 0C (402 + bazaar extension)
- Static tools in server-card required - runtime `tools/list` alone fails Smithery when auth blocks scan

- [ ] Complete P0 + P1 endpoints
- [ ] Publish MCP Registry
- [ ] Re-scan isitagentready ≥ Level 4

---

## Phase 0C - x402 Bazaar extension

**Hygiene scope (reverified 2026-09-01):** Index **QR + OG only** (~$0.50 USDC). Do not block Show HN on full 11-route indexing.

**Runbook:** [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) (verified Aug 2026)

**Live status:** Valid x402 402s on QR/OG, but **not Bazaar-indexed** - CDP validate returns `bazaarExtension: null`.

### Prerequisites

- [ ] `npm i @x402/extensions@^2.23.0` (not in package.json today)
- [ ] Register `bazaarResourceServerExtension` on `x402ResourceServer` in `src/lib/x402/server.ts`
- [ ] Extend `x402RouteConfig()` + `with-paid-route.ts` with `discovery` option
- [ ] Per-route `declareDiscoveryExtension({ inputSchema, output, bodyType? })` - metadata is **per-route**, not global

### Env (Vercel prod)

| Variable | Purpose | Status |
|----------|---------|--------|
| `CDP_API_KEY_ID` | CDP facilitator (required for Bazaar) | [ ] |
| `CDP_API_KEY_SECRET` | CDP facilitator | [ ] |
| `X402_PAY_TO_ADDRESS` | Already set | ✅ |
| `X402_NETWORK` | `eip155:8453` | ✅ |
| `X402_FACILITATOR_URL` | **Must be unset** - PayAI does NOT index to CDP Bazaar | [ ] verify |

`CDP_WALLET_SECRET` **not needed** - ForgeKit uses manual pay-to address.

### Indexing trigger

Settlement through **CDP facilitator only** (verify alone insufficient). Agentic.market and AgentKit `x402_discover` mirror CDP Bazaar - no separate registration.

- **Minimum viable:** QR + OG settlements (~$0.004 USDC)
- **Full:** all 11 x402 routes
- **Timing:** catalog 10–15 min; 30-day inactivity removes listing

- [ ] Deploy Bazaar extension + CDP keys
- [ ] CDP validate → `bazaarExtension: { found: true }`
- [ ] Settle QR + OG (minimum) or all routes
- [ ] Poll CDP discovery / Agentic.market / x402-list
- [ ] Optional: manual submit to x402-list.com via `forgekitagentic@agentmail.to`
- [ ] Ship `/.well-known/x402.json` (community scanner manifest)

---

## Phase 0D - Entity profiles (ops)

**Runbook:** [entity-profiles-checklist.md](../ops/entity-profiles-checklist.md) (verified Aug 2026)

Monitor **`forgekitagentic@agentmail.to`** via AgentMail API. Batch submit in one afternoon (~4 hrs).

### Pre-flight blockers (must complete first)

| Blocker | Action | Status |
|---------|--------|--------|
| Domain email routing | Route `ops@useforgekit.dev` → `forgekitagentic@agentmail.to` (Cloudflare Email Routing). Platforms require `@useforgekit.dev` for domain-match - `@agentmail.to` alone fails. | [ ] |
| Privacy policy page | G2/GDM require privacy policy on site. Ship `/privacy` (+ `/terms`) before G2 submit. | [ ] |
| Logo + copy kit | Export PNGs (400/512/280/256px); tagline, 150–300 word description, screenshots - [g2-listing-checklist.md](../ops/g2-listing-checklist.md) | [ ] |

### Corrections from research

- **G2 ≠ G2 Digital Markets** - separate logins and review pools
- **GDM** - Capterra publishes first; GetApp/Software Advice added later from same cabinet
- **AlternativeTo** - free queue is **months**; **$5 priority** = 1–2 business days. Use "Suggest new application" (not `/manage/new/` - 404)
- **Lead with API platform positioning** - avoid "online tools" framing (AlternativeTo auto-decline risk)

### Submit order

| # | Platform | URL | Goes live | Status |
|---|----------|-----|-----------|--------|
| 1 | Crunchbase | [crunchbase.com](https://www.crunchbase.com) | Same day | [ ] |
| 2 | Wellfound | [wellfound.com/onboarding/recruit](https://wellfound.com/onboarding/recruit) | Same day | [ ] |
| 3 | SaaSHub | [saashub.com/services/submit](https://www.saashub.com/services/submit) | 1–7 days | [ ] |
| 4 | StackShare | [stackshare.io/tools/new](https://stackshare.io/tools/new) | 1–3 days | [ ] |
| 5 | Crozdesk | [vendor.revleads.com/user/signup](https://vendor.revleads.com/user/signup) | 2–5 days | [ ] |
| 6 | G2 | [g2.com/products/new](https://www.g2.com/products/new) | 4–8 biz days | [ ] |
| 7 | G2 Digital Markets | [app.g2digitalmarkets.com/get-listed/start](https://app.g2digitalmarkets.com/get-listed/start) | ~1–2 weeks | [ ] |
| 8 | AlternativeTo | [alternativeto.net](https://alternativeto.net) → Suggest new application | Months / $5 = 1–2 days | [ ] |
| 9 | Wikidata | After Crunchbase + G2 URLs exist | Community moderation | [ ] defer |

- [ ] Complete pre-flight blockers
- [ ] Submit platforms 1–8 in order
- [ ] Update G2 review URL in `src/app/docs/page.tsx` after slug confirmed
- [ ] Wikidata item after directory URLs exist for references

---

## Phase 0E - AI crawler allowlist + GEO baseline

**Runbook:** [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md) (verified Aug 2026)

**Current state:** `User-agent: *` → `Allow: /` already permits search crawlers. Phase 0E adds **explicit groups** for documentation and future split policies (training vs search bots).

### robots.ts change

Add dedicated rule for AI search crawlers. **Must repeat disallows** - bot-specific groups don't inherit from `*`:

`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `bingbot`, `Googlebot`, `Google-Extended`, `Amzn-SearchBot`, `Applebot`, `DuckAssistBot`, `Bytespider` (optional)

Keep `Content-Signal: ai-train=yes, search=yes, ai-input=yes`. Verify WAF isn't blocking crawlers independently.

- [ ] Add explicit AI search crawler group to `src/app/robots.ts`
- [ ] Verify `curl https://useforgekit.dev/robots.txt` after deploy

### Otterly.ai - pricing correction

| Plan | Cost | Prompts |
|------|------|---------|
| Lite | $29/mo | **15** |
| Standard | $189/mo | 100 |

**25 prompts requires Standard**, not Lite alone. Lite shortcut: run top 15 buyer prompts first.

Free alternatives: [OneGlanse](https://github.com/tfnick/oneglanse) or [Habibi](https://github.com/moaljumaa/habibi) self-hosted (~$5–15/mo OpenRouter).

- [ ] Start Otterly Lite (15 prompts) or Standard trial (25 prompts)
- [ ] Brand report: ForgeKit + competitors (Urlbox, ScreenshotOne, ApiFlash, etc.)
- [ ] GEO audit on `/`, `/tools/screenshot`, top comparison pages

See [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md) for full 25-prompt list.

---

## Phase 0 exit criteria

All must pass before starting [discoverability-backlog.md](./discoverability-backlog.md):

| # | Criterion | Verify |
|---|-----------|--------|
| 1 | GSC indexation baseline logged (week 1 ops) | `/dashboard/pseo` |
| 2 | `server-card.json` + fixed `mcp.json` + MCP 401 live | curl + isitagentready |
| 3 | `agent-skills/index.json` + x402.json live | curl |
| 4 | MCP Registry `server.json` published | registry search |
| 5 | isitagentready ≥ Level 4 | API scan |
| 6 | CDP Bazaar: ≥1 settlement per x402 route | CDP validate / Agentic.market |
| 5 | G2 + AlternativeTo + SaaSHub profiles submitted | Manual |
| 6 | Privacy policy live at `/privacy` | curl |
| 7 | `@useforgekit.dev` email routed to AgentMail | Test verify email |
| 8 | AI search crawlers explicitly allowed | robots.ts |
| 9 | AgentMail inbox receiving verification mail | API poll |

---

## Phase 0 cost

| Item | Cost |
|------|------|
| Eng time (well-known URIs, Bazaar) | $0 |
| x402 test settlements | ~$0.50–5 USDC |
| Entity listings | $0–20 (AlternativeTo fast-track optional) |
| Otterly.ai (3 mo) | ~$87 (Lite, 15 prompts) or ~$567 (Standard, 25 prompts) |
| AgentMail | $0 (inbox provisioned) |
| **Total** | **~$0–110** |
