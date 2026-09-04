# Monetization — Agent Ship Verification (Lead #1)

**Rank:** #1 passive-income lead (Sep 2026 research)  
**Strategy:** Ship the **generation + x402 payment + (planned) citation verification** bundle nobody else has — not "own agent-ready launch verification" (see correction below).  
**Related:** [agent-api-opportunities.md](../done/agent-api-opportunities.md) · [discoverability.md](./discoverability.md) · [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) · [ship-verify-implementation-plan.md](../ops/ship-verify-implementation-plan.md)

> **Correction (Sep 2026):** This doc originally claimed "zero meaningful ship-readiness competition." That was wrong — the category actively formed Mar–Aug 2026 (Cloudflare's isitagentready.com, Vercel's 39-check Agent Readability Spec, Google's Lighthouse "Agentic Browsing" audit, 15+ independent scanners, 5+ badge programs). The scan/score layer is now a commodity trending free. ForgeKit's real, unreplicated edge is narrower: **agent-payable generation** (x402-native ship-pack/ship-verify, live in prod) **bundled with an existing paying-customer product line**, plus a roadmap bet on **live citation verification**.

---

## The bet

Reposition ForgeKit from commodity screenshot/PDF pricing to **outcome-priced agent shipping**:

- `POST /api/v1/ship-pack` — robots.txt, sitemap, llms.txt, ai.txt, manifest
- `POST /api/v1/ship-verify` — scored OG/robots/llms/SEO checklist JSON
- `POST /api/v2/ship-verify` — categorized v2 rubric (site-type-aware)
- `POST /api/v1/ship-bundle` — pack + live audit + certificate (sync)
- Bundled with screenshot, OG, MCP, and x402 for autonomous agent discovery

**Target price framing:** $0.50–5.00 per **verified launch**, not $0.002 per credit.

---

## Why this wins

**Category reality (corrected Sep 2026):** the checklist/scan layer is crowded and commoditizing — Cloudflare (isitagentready.com, free, MCP server), Vercel (39-check spec), Google (Lighthouse/DevTools, free), plus 15+ independent tools and 5+ badge programs. ForgeKit does **not** compete on check count, free scanning, or badges.

| Factor | Signal |
|--------|--------|
| **Unique asset** | No competitor bundles *generation* (ship-pack) + *x402-native payment* + MCP + an existing paid screenshot/PDF/OG product line with real customers |
| **Genuine remaining gap** | Nobody combines (a) file generation + scoring + native x402 agent payment, AND (b) live citation verification. Only GEO Auditor does (b), Apify-only, not agent-payable |
| **Distribution moat** | Registry + Bazaar + AI citations → agents call via x402 without human signup, cross-sold into existing paying customers |
| **Dual-rail funnel** | x402 for agent trials; API keys/credits for sustained dev usage (85%+ Y1 revenue) |
| **Not a moat (be honest)** | Prowl already proves agents will pay for readiness scoring (x402-metered) — validated demand signal, not first-mover exclusivity |

---

## Revenue model

| Stream | Y1 conservative | Y1 optimistic | Passive quality |
|--------|-----------------|---------------|-----------------|
| x402 per-call (ship-verify, ship-pack, bundles) | $50–500/mo | $1–3K/mo | ★★★★ |
| Agent-driven API key signups | Low volume | Compounding | ★★★ |
| Outcome-priced workflow bundles | $100–500/mo | $2–5K/mo | ★★★★ |

**Honest ceiling:** x402 Bazaar total GMV is ~$12–24K/mo across all listings. Treat x402 as **distribution + optionality**, not primary income in 2026.

---

## Existing assets (shipped in repo)

- [x] `ship-pack` + `ship-verify` v1 API routes (dual-rail x402 + credits)
- [x] `POST /api/v2/ship-verify` — 6-category v2 rubric
- [x] `POST /api/v1/ship-bundle` + `ship-bundle-premium`
- [x] MCP tools: `forgekit_ship_pack`, `forgekit_ship_verify`, `forgekit_ship_verify_v2`, `forgekit_ship_bundle` (legacy aliases kept)
- [x] x402 MCP transport for paid tools (`src/lib/mcp/x402-tools.ts`)
- [x] SSRF hardening, scan rate limits, per-user idempotency keys
- [x] AI-crawler server logging, MCP `client_origin`, post-signup attribution survey
- [x] Bazaar discovery schemas enriched; settle script covers all 11 routes
- [x] ToS/privacy scanning clauses
- [x] Agent skills: `forgekit-ship-pack`, `ship-pack-verify` plugin skill
- [x] x402 prices in [`src/lib/x402/prices.ts`](../../src/lib/x402/prices.ts)
- [x] `server-card.json`, OpenAPI, `llms.txt` discovery

**Done record:** [agent-ship-verification.md](../done/agent-ship-verification.md)

---

## Your action items

Code is merged locally; these steps are **on you** before the Day 30/60/90 clock starts.

### Deploy & database

- [ ] Deploy current branch to Vercel prod — **prod still on 1.1.0** (ship-bundle/v2 return 404; server-card has 11 tools not 14)
- [x] Apply migration: `npm run db:push` — applied `20260902200000_idempotency_key_scope.sql` on 2026-09-02

### P0 — Unblock discovery (do first)

- [x] Add `CDP_API_KEY_ID` + `CDP_API_KEY_SECRET` to **Vercel prod** (present; `X402_FACILITATOR_URL` unset)
- [x] Confirm `X402_FACILITATOR_URL` is **unset** in prod (CDP facilitator auto-selected when CDP keys present)
- [x] Add `CDP_WALLET_SECRET` to local `.env.local` (present)
- [x] Fund CDP payer wallet with ~$0.50 USDC on Base — **`0x0dE60910cc9c2f0C30dbC45307ea88aBD999b871`** (funded 2026-09-04)
- [x] Run prod settlements: `FORGEKIT_URL=https://useforgekit.dev npm run discovery:settle-bazaar` — all 11 routes paid 2026-09-04
- [x] Verify Bazaar indexing: `npm run discovery:verify-bazaar` — **pass** (11 routes in merchant catalog; [done](../done/cdp-bazaar-indexing.md))
- [x] MCP Registry — **already live** since 2026-08-27 (`registry.modelcontextprotocol.io` returns `dev.useforgekit/forgekit`). Republish after deploy to bump version/icons to 1.2.0.
- [ ] Smoke-test x402 MCP paid tools (`forgekit_ship_pack` / `forgekit_ship_verify`) with `_meta["x402/payment"]` — blocked until prod deploy (new MCP/x402 code not live)
- [x] Re-scan ForgeKit on [isitagentready.com](https://isitagentready.com/useforgekit.dev) — **Level 5 Agent-Native (80/100)** on 2026-09-02. Only gap: DNS-AID records (3/4 Discoverability).

### P0 — Directory fan-out (after Registry publish)

- [ ] Smithery: `smithery mcp publish https://useforgekit.dev/mcp -n dev.useforgekit/forgekit`
- [ ] Glama: `/.well-known/glama.json` exists but minimal (maintainers only) — add MCP endpoint metadata
- [ ] mcp.so web form
- [ ] Cline / awesome-mcp-servers GitHub issue + 400×400 logo

### P1 — Start the metrics clock

- [x] Record **Day 0** date when Bazaar + MCP Registry are both live — **2026-09-04** (Registry since 2026-08-27; Bazaar 11/11 indexed — [cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md))
- [ ] Day 30 ops gate — [ship-verify-implementation-plan.md](../ops/ship-verify-implementation-plan.md)
- [ ] Enable Vercel **AI Bots** managed ruleset (one-click; complements server-side crawler logging)

### P1 — Marketing & copy (no code blocker)

- [ ] Directory/listing copy emphasizes ShipPack + ship_verify + ship-bundle (not screenshot-only)
- [ ] Answer-first copy on `/tools/screenshot` and ship-related docs
- [ ] Otterly prompts: "MCP ship verification", "agent-ready site audit", "x402 screenshot API"

### P2 — Measurement & growth

- [ ] G2 + Reddit corroboration for Perplexity citations (third-party track)
- [ ] Day 60 / Day 90 scorecard review — SQL queries in [ship-verify-implementation-plan.md](../ops/ship-verify-implementation-plan.md)

### P3 — Next product bet (after infra green)

- [ ] Live citation verification via OpenRouter probes (ChatGPT/Claude/Perplexity) — highest-ceiling differentiator, unbuilt

---

## Backlog (engineering / product)

### P0 — Ops (code done; see action items above)

- [x] Bazaar `inputSchema` / `outputSchema` enriched in `src/lib/x402/discovery.ts`
- [x] Settle script extended to all 11 routes (`scripts/discovery/settle-cdp-bazaar.mts`)
- [x] CDP facilitator keys in Vercel prod — confirmed 2026-09-04
- [x] CDP settlements + merchant catalog — **all 11 routes** 2026-09-04 ([cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md))
- [ ] MCP Registry DNS TXT + publish — **you**

### P1 — Positioning & packaging

- [x] Reframe pricing/marketing around **outcomes** ("launch verification", "agent-ready audit")
- [x] Add **ship-bundle** endpoint (Standard sync + Premium async tiers)
- [ ] Directory copy emphasizes ShipPack + ship_verify (not screenshot-only) — **you**
- [ ] Live citation verification (promote from P3 — highest-ceiling unbuilt differentiator)

### P2 — GEO & measurement

- [ ] Otterly prompts — **you** (also listed in action items above)
- [ ] Answer-first copy on `/tools/screenshot` and ship-related docs — **you**
- [ ] G2 + Reddit corroboration for Perplexity citations — **you**

### P3 — Product extensions (optional)

- [x] ~~"ForgeKit Certified Agent-Ready" embeddable badge~~ — **CUT (Sep 2026).** 5+ competing badge programs exist; a 6th dilutes trust. Reconsider only with live citation verification + receipt-backed re-verified claims.
- [x] ~~Agent Ship Certification scored badge~~ — **CUT**, same reason.
- [x] x402 launch bundle: ship-pack + verify + certificate via `ship-bundle`
- [ ] Live citation verification via OpenRouter probes (ChatGPT/Claude/Perplexity)

---

## Explicit non-goals

- Commodity search/scrape catalogs (Exa/Firecrawl territory)
- Chase $0.001 atomic endpoints on Bazaar
- Expect Bazaar listing alone to drive meaningful revenue without schema + settlements
- Compete on raw check-count vs agent-ready.dev (71 checks) or Cloudflare free scans
- WebMCP-specific first-mover work (Chrome origin trial ends ~Oct 2026)

---

## Success metrics

| Metric | Target (90 days post-Bazaar) |
|--------|------------------------------|
| CDP Bazaar `bazaarExtension.found` | All 11 routes |
| Otterly mention rate (niche prompts 21–24) | ≥25% |
| x402 settlements (ship-verify + ship-pack) | >0 organic/week |
| MCP tool calls (ship_pack, ship_verify) | Trending up |
| Agent-attributed signups | Track via survey + `utm_source` |

**Decision framework:** Day 30/60/90 checkpoints start when Bazaar + MCP Registry are live. Day 90 is a **diagnostic checkpoint**, not a hard kill date — category-creation timelines run 6–18 months. See [ship-verify-implementation-plan.md](../ops/ship-verify-implementation-plan.md).

---

## Key sources

- [agentatwork.xyz x402 economy](https://agentatwork.xyz/notes/x402-economy.html)
- [CDP Bazaar docs](https://docs.cdp.coinbase.com/x402/bazaar)
- Internal: [agent-api-opportunities.md](../done/agent-api-opportunities.md)
