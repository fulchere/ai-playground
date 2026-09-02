# Discoverability Phase 1 - Agent Discovery Blitz

**Active:** Weeks 0–2 of Phase 1 plan  
**Strategy:** [discoverability-playbook.md](../playbooks/discoverability-playbook.md)  
**Runbook:** [phase1-mcp-directory-runbook.md](../ops/phase1-mcp-directory-runbook.md)  
**Exit audit:** [phase1-exit-audit.md](../ops/phase1-exit-audit.md)  
**Prerequisite eng:** [discoverability-phase0.md](../done/discoverability-phase0.md)

**Do not start directory submissions until Week 0 exit gates pass.**

---

## Week 0 - Exit gates

| # | Gate | Doc | Status |
|---|------|-----|--------|
| 1 | isitagentready ≥ Level 4 | [markdown-for-agents.md](../done/markdown-for-agents.md) | [ ] Set `VERCEL_AUTOMATION_BYPASS_SECRET` in Vercel + redeploy |
| 2 | MCP Registry published | [mcp-registry-publish.md](../ops/mcp-registry-publish.md) | [ ] DNS TXT + publish |
| 3 | CDP Bazaar indexed | [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) | [ ] CDP keys prod + QR/OG settlements |
| 4 | Email routing | [email-routing.md](../ops/email-routing.md) | [x] Verified 2026-08-29 |
| 5 | Entity batch (G2, AlternativeTo, SaaSHub) | [entity-submission-tracker.md](../ops/entity-submission-tracker.md) | [x] Submitted — reviews pending |

**Parallel (not a Phase 1 gate):** Indexation ramp — [indexation-week-3.md](../ops/indexation-week-3.md)

Verify: `./scripts/discovery/verify-phase1-gates.sh`

### Markdown prod fix (gate #1)

1. Vercel → Project → Settings → Deployment Protection → **Protection Bypass for Automation**
2. Copy secret → add as env var `VERCEL_AUTOMATION_BYPASS_SECRET` (Production)
3. Redeploy production
4. Confirm: `curl -sI -H 'Accept: text/markdown' https://useforgekit.dev/` → `Content-Type: text/markdown`

Code: internal markdown fetch sends `x-vercel-protection-bypass` header when secret is set.

---

## Week 1 - Core cascade

### Day 1 - Registry + Smithery + Glama

- [ ] Pre-flight probes pass
- [ ] [MCP Registry publish](../ops/mcp-registry-publish.md)
- [ ] [Smithery publish](../ops/smithery-publish.md) - gate: 11 tools
- [ ] [Glama connector](../ops/glama-connector.md) - gate: Healthy + claimed

### Day 2 - cursor.directory + agent dirs

- [ ] Push `forgekit-agent-plugin` to GitHub; tag v1.0.0
- [ ] [cursor.directory](../ops/cursor-directory-submit.md)
- [ ] [Agent directories](../ops/agent-directories-submit.md): AgentNDX, x402-list, llmstxt.*

### Days 3–5 - Secondary MCP dirs

- [ ] mcp.so
- [ ] MCP Server Hub
- [ ] PulseMCP check (email if missing)

---

## Week 2 - Optimization

- [ ] Smithery score ≥80
- [ ] awesome-mcp-servers PR (after Glama badge)
- [ ] awesome-copilot external plugin issue
- [ ] Claude plugin directory form
- [ ] [Phase 1 exit audit](../ops/phase1-exit-audit.md)

---

## Engineering shipped (Phase 1)

| Item | Path |
|------|------|
| glama.json route | `src/app/.well-known/glama.json/route.ts` |
| Markdown Vercel bypass | `src/app/api/internal/markdown/route.ts` |
| MCP install snippets | `src/components/docs/McpInstallSection.tsx` |
| Agent plugin bundle | `forgekit-agent-plugin/` |
| Pre-flight script | `scripts/discovery/verify-phase1-gates.sh` |

---

## Research corrections (Aug 2026)

- cursor.directory primary path: **`/plugins/new`** (not `/mcp/new`)
- x402.org `partners-data` PR **sunsetted** - use CDP Bazaar + x402-list
- PulseMCP **auto-ingests** from Official Registry; email only if missing
- Anthropic Connectors Directory requires **OAuth 2.1 DCR** - defer to Phase 3
- MCPFind blocked until **npm package** published
- Official Registry publish is **instant**; directory ETL takes hours–7 days

---

## Exit criteria

See [phase1-exit-audit.md](../ops/phase1-exit-audit.md). When all pass → `docs/done/discoverability-phase1.md` → Show HN planning.
