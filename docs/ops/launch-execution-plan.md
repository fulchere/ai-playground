# Launch execution plan

**Goal:** ForgeKit visible, discoverable, and ready to monetize.  
**Loop:** Hourly monitor (`AGENT_LOOP_WAKE_launch`) until Show HN posted + Bazaar indexed.  
**Inbox:** `forgekitagentic@agentmail.to`  
**Updated:** 2026-09-01

---

## Current scorecard

| Gate | Status | Notes |
|------|--------|-------|
| Phase 1 gates script | ✅ 6/6 | `./scripts/discovery/verify-phase1-gates.sh` |
| Glama public Healthy | ✅ | Ownership verified, 11 tools, tested 2026-09-01 |
| MCP Registry + Smithery + cursor.directory | ✅ | 11 tools live |
| AgentNDX | ⏳ | Submitted 2026-08-29, ≤48h review |
| x402-list | ⏳ | Submitted, 7-day review; 1 result in API |
| Entity batch (G2 + AT + SaaSHub) | ⏳ | G2 approved; AT/SaaSHub pending |
| CDP Bazaar indexed | ✅ | All 11 routes 2026-09-04 — [cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md) |
| Show HN | 🔜 | Ready to post; Bazaar optional for honest launch |

**Only hard blocker for Show HN:** none — Bazaar is P1 discovery, not launch honesty.

---

## Phase A — Done (no action)

- [x] Homepage honesty + MCP-first hero
- [x] `/docs` install snippets (Cursor, Claude, VS Code)
- [x] `forgekit-agent-plugin` public + `v1.0.0`
- [x] Glama connector Healthy + claimed
- [x] G2 approved (`/docs` review link wired)
- [x] AlternativeTo + SaaSHub submitted
- [x] AgentNDX + MCP Server Hub + llmstxt submitted
- [x] Logo PNG exports → `docs/ops/assets/forgekit-logo-{256,280,400,512}.png`
- [x] Show HN draft → `docs/ops/show-hn-draft.md`

---

## Phase B — Waiting (loop monitors)

| Item | Check | Action when unblocked |
|------|-------|----------------------|
| Coinbase USDC hold | Coinbase → Available balance | Send $0.01 USDC on Base → `0x0dE60910cc9c2f0C30dbC45307ea88aBD999b871` |
| CDP Bazaar | `npm run discovery:settle-bazaar` | Then `npm run discovery:verify-bazaar` |
| AgentNDX live | agentndx.ai search | Tick audit #7 |
| SaaSHub live | saashub.com/forgekit 200 | Tick entity tracker |
| AlternativeTo live | alternativeto.net/software/forgekit | May take months (free queue) |
| x402-list approved | x402-list.com API | Auto-import accelerates after Bazaar |

---

## Phase C — Execute now (agent-owned)

### C1. Secondary entity profiles (~2 hrs)

| Platform | URL | Status |
|----------|-----|--------|
| Crunchbase | crunchbase.com/add-new | Blocked by Cloudflare — retry with login |
| StackShare | stackshare.io/tools/new | Needs account login |
| Crozdesk | vendor.revleads.com | Optional P1 |
| G2 Digital Markets | app.g2digitalmarkets.com | Optional P1 |

Use copy from `entity-copy-kit.md`. Verify with `ops@useforgekit.dev`.

### C2. llms.txt directories

| Platform | Status |
|----------|--------|
| llmstxt.site | Submitted 2026-09-01 |
| llmstxt.info | Submit via browser |

### C3. Week 2 deferrals (post-Show HN)

- awesome-mcp-servers PR (after Glama badge)
- Claude plugin directory (2–4 week review)
- Product Hunt (3–4 days after Show HN if engagement OK)

---

## Phase D — Show HN launch

**When:** Next Tuesday–Thursday, 8–10 AM Pacific  
**URL:** https://useforgekit.dev/docs (not homepage)  
**Draft:** `docs/ops/show-hn-draft.md`

### Day-before pre-flight

```bash
./scripts/discovery/verify-phase1-gates.sh
./scripts/discovery/verify-cdp-bazaar.sh   # optional if hold cleared
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}' | jq '.level'
```

Manual:
- [x] Glama Healthy + 11 tools
- [ ] Smithery 11 tools loads
- [ ] cursor.directory scan `safe`
- [ ] "Add to Cursor" deeplink from hero
- [ ] `/docs` playgrounds work

### Launch day

- Monitor MCP 401/402 rates + signups
- Respond to HN within 2 hours
- Watch Glama/Smithery referral traffic

---

## Loop behavior

Every hour the agent:

1. Polls AgentMail for verification emails
2. Checks CDP payer wallet USDC balance on Base
3. Retries `discovery:settle-bazaar` if funded
4. Checks listing URLs (AgentNDX, SaaSHub, G2)
5. Executes any unblocked submissions
6. Reports delta

**Stop loop when:** Show HN posted + Bazaar indexed (or user says stop).

---

## Monetization path (post-launch)

1. Show HN → docs → GitHub signup → API key (1,000 free credits at signup)
2. x402 USDC on Base for agents without accounts
3. Stripe upgrade at usage limits
4. Product Hunt if Show HN engagement ≥ baseline
