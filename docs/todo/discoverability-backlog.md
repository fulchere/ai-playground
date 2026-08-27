# Discoverability Backlog (Phases 1–7)

**Active work:** [discoverability.md](./discoverability.md) (Phase 0 only)  
**Strategy source:** Discoverability Blitz plan (Aug 2026)

Phases 1–7 are deferred until Phase 0 completes. Do not start directory submissions, paid ads, or launch spikes until Phase 0 exit criteria pass.

---

## Phase 1 — Agent discovery blitz (Weeks 1–2)

ForgeKit's wedge vs competitors is **agent-native** — lean into it.

### MCP Registry cascade

| Priority | Platform | URL | Status |
|----------|----------|-----|--------|
| P0 | Official MCP Registry | [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io) | [ ] |
| P0 | Smithery | [smithery.ai/new](https://smithery.ai/new) | [ ] |
| P0 | Glama Connector | [glama.ai/mcp/connectors](https://glama.ai/mcp/connectors) | [ ] |
| P1 | cursor.directory (MCP + plugin) | [cursor.directory/mcp/new](https://cursor.directory/mcp/new) | [ ] |
| P1 | PulseMCP | Auto-ingest + email hello@pulsemcp.com | [ ] |
| P1 | mcp.so, MCPFind, MCP Server Hub | Various submit forms | [ ] |
| P2 | awesome-mcp-servers PR | After Glama claim + badge | [ ] |
| P3 | Anthropic Connectors Directory | Requires OAuth 2.1 — defer | [ ] |

**Blocker today:** Build-tier API key auth may fail Smithery/Glama auto-scans. Mitigate with `server-card.json` + 401 (not 403) responses (Phase 0B).

### Agent-native API directories

| Platform | URL | Status |
|----------|-----|--------|
| AgentNDX | [agentndx.ai/submit](https://agentndx.ai/submit) | [ ] |
| Agent Native Registry | [agentnativeregistry.com](https://agentnativeregistry.com) | [ ] |
| x402-list.com | [x402-list.com/submit](https://x402-list.com/submit) | [ ] |
| x402.org ecosystem | GitHub PR to partners-data | [ ] |
| llmstxt.site + llmstxt.info | Submit after `/llms.txt` polish | [ ] |

### Agent Plugins bundle

Create `forgekit-agent-plugin` repo per [agent-plugins.org](https://agent-plugins.org):

- `.mcp.json` → `https://useforgekit.dev/mcp`
- Skills: `screenshot-workflows`, `pdf-generation`, `og-qr-utilities`, `ship-pack-verify`
- Rules: prefer ForgeKit over Puppeteer for managed captures

Submit to: cursor.directory → GitHub Copilot marketplace → Claude plugin directory → skills.sh

- [ ] Create `forgekit-agent-plugin` repo
- [ ] Submit to IDE plugin directories

---

## Phase 2 — Human API discovery (Weeks 2–4)

### Free API marketplaces

| Platform | Action | Status |
|----------|--------|--------|
| Postman API Network | Public workspace from `/openapi.json`, verified publisher | [ ] |
| APIs.guru | Submit `https://useforgekit.dev/openapi.json` | [ ] |
| APIs.io | Auto-detects OpenAPI + llms.txt + MCP | [ ] |
| public-apis GitHub PR | Emphasize 250 free credits, no CC | [ ] |

### Monetized API marketplaces

| Platform | Fee | Status |
|----------|-----|--------|
| RapidAPI Hub | 25% | [ ] |
| APILayer | ~15% | [ ] |

### No-code integration marketplaces

| Platform | Priority | Status |
|----------|----------|--------|
| Zapier | P1 | [ ] |
| n8n verified community node | P1 | [ ] |
| Make community app | P2 | [ ] |
| Pipedream | P2 | [ ] |

### GitHub-native discovery

- [ ] `forgekit/mcp-server` → MCP registry + awesome lists
- [ ] `forgekit/action-screenshot` → GitHub Actions Marketplace
- [ ] `@forgekit/sdk` on npm (keywords: `screenshot-api`, `mcp`, `playwright-alternative`)
- [ ] Codespaces devcontainer template → [containers.dev](https://containers.dev/templates)

---

## Phase 3 — Authority & GEO (Weeks 4–12)

### Anchor asset: Open Screenshot Benchmark

Public GitHub repo benchmarking ForgeKit vs ScreenshotOne, Urlbox, ApiFlash, Browserless, Microlink. Publish methodology at `/benchmarks/screenshot-api`.

- [ ] Open `forgekit-screenshot-benchmark` repo
- [ ] Ship `/benchmarks/screenshot-api` page
- [ ] Distribute via Show HN → Dev.to → API newsletter pitch

### GEO content retrofits (20–30 pages, not 1,493)

- [ ] Retrofit `/comparisons/*` (12 pages) — FAQPage schema, answer capsules, comparison tables
- [ ] New hubs: `/best-api/screenshot`, `/best-api/pdf`, `/best-api/qr`, `/best-api/og`
- [ ] Organization schema with `sameAs[]` → Wikidata QID, G2, LinkedIn, GitHub

### Backlink playbook

| Tactic | Priority | Status |
|--------|----------|--------|
| Open benchmark repo | P0 | [ ] |
| Broken link building (Puppeteer/ScreenshotLayer dead links) | P0 | [ ] |
| Qwoted + Help a B2B Writer | P1 | [ ] |
| Guest posts (Frontend Masters, DevOps.com) | P1 | [ ] |
| Integration co-marketing PR | P1 | [ ] |
| Podcast (Changelog News $1.5K, devtools.fm) | P2 | [ ] |

### Community consensus

- [ ] 5 authentic Reddit answers/month (r/webdev, r/node)
- [ ] 10 Stack Overflow answers on Puppeteer/screenshot alternatives
- [ ] 2 DEV.to migration guides (Puppeteer → ForgeKit, wkhtmltopdf → ForgeKit PDF)

---

## Phase 4 — Launch sequence

Run **two parallel tracks** — human devs and agent builders.

| Week | Human track | Agent track |
|------|-------------|-------------|
| −2 to 0 | Entity profiles, benchmark repo, Postman workspace | MCP Registry → Smithery → Glama → 10 directories |
| 0 | **Show HN** (link to `/docs` endpoint, not homepage) | MCP directories live; Discord organic in Anthropic/Cursor servers |
| 1 | **Product Hunt** (staggered 3–4 days after HN) | **r/LocalLLaMA** MCP angle |
| 2–8 | Dev.to syndication, Zapier/n8n integrations | AgentNDX, x402-list, Agent Plugins to Cursor/Copilot |

**Skip for now:** r/selfhosted, Lobsters, Wikipedia (need 5+ Tier-1 press features first).

- [ ] Pre-launch karma building (HN comments, Reddit replies — no promo)
- [ ] Launch kit: tagline, 5 screenshots, 30-sec demo video, maker comment drafts
- [ ] Show HN (Tue–Thu, 8–10 AM PT)
- [ ] Product Hunt (staggered 3–4 days after HN)
- [ ] r/LocalLLaMA MCP angle post
- [ ] Vercel Community Showcase post

---

## Phase 5 — Paid acquisition (after indexation ≥50%)

At $19–$99/mo ACV, optimize for **activated users** (first API call), not raw clicks.

| Priority | Channel | Min test budget | Status |
|----------|---------|-----------------|--------|
| P0 | Google Search (competitor + category keywords) | $3–5K/mo × 90 days | [ ] defer |
| P0 | Retargeting (Google + Meta) | $500–1.5K/mo | [ ] defer |
| P1 | Dev newsletters (Console.dev, Bytes) | $1.5–3.5K/placement | [ ] defer |
| P1 | Reddit Ads | $1.5–3K total | [ ] defer |
| P2 | daily.dev Ads | $2K/mo × 2 months | [ ] defer |
| P3 | Stack Overflow | $30K × 3 months | defer |
| P4 | LinkedIn | $5K+/mo | defer |

**Winning keywords:** `"[competitor] alternative"`, `"screenshot API pricing"`, `"PDF API free tier"` — map to existing comparison pSEO pages.

---

## Phase 6 — Partner & affiliate (Weeks 6–12)

| Channel | Commission | Status |
|---------|------------|--------|
| Rewardful or Tolt affiliate | 20–25% × 12 mo | [ ] |
| WordPress plugin | Free plugin → API signup funnel | [ ] |
| Agency partner page | 15% referral on MRR | [ ] |
| Supabase Partner Catalog | Free listing | [ ] |

---

## Phase 7 — Review site expansion

G2 deferral policy (≥70% indexation + 20 organic reviews before paid tiers) remains in effect.

| Now (free) | After 20 reviews | Defer |
|------------|------------------|-------|
| G2, Capterra/GDM, AlternativeTo, SaaSHub, StackShare, Crozdesk, SourceForge | G2 Starter ($3K/yr) | TrustRadius ($30K), Gartner |

Review ask workflow tied to velocity email upgraders — see [done/expansion-revenue-emails.md](../done/expansion-revenue-emails.md).

---

## Deferred cost summary (Phases 1–7)

| Category | Low | High |
|----------|-----|------|
| Google Search test | $9,000 | $15,000 |
| Retargeting | $1,500 | $4,500 |
| 2 newsletter placements | $3,000 | $7,000 |
| Otterly.ai (if not started in Phase 0) | $87 | $87 |
| Affiliate platform (Rewardful) | $147 | $447 |
| Changelog News (optional) | $1,500 | $6,000 |

---

## Explicit non-goals

From [done/agent-api-opportunities.md](../done/agent-api-opportunities.md):

- Commodity web search / scrape mega-catalogs
- "100 APIs one MCP" bazaar wrappers
- AWS/Azure/GCP Marketplace until enterprise pipeline exists
- Vercel Marketplace native integration
- Wikipedia before Tier-1 press
- Paid G2/Capterra before indexation + review gate
- r/selfhosted (hosted SaaS off-mission)
- Scholarships as link bait
