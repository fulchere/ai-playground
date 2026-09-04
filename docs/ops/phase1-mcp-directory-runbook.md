# Phase 1 - MCP directory runbook

Day-by-day checklist for the Agent Discovery Blitz. **Do not start until Week 0 exit gates pass.**

**Strategy:** [discoverability-playbook.md](../playbooks/discoverability-playbook.md)  
**Active checklist:** [discoverability-phase1-ops-closeout.md](../done/discoverability-phase1-ops-closeout.md) · deferred items in [discoverability-backlog.md](../todo/discoverability-backlog.md)
**Exit audit:** [phase1-exit-audit.md](./phase1-exit-audit.md)

**Listing headline (use everywhere):**

> Agent-native developer utility API - hosted MCP, x402 pay-per-call (USDC on Base), no signup required.

**Verification inbox:** `forgekitagentic@agentmail.to` (poll via AgentMail API)

---

## Week 0 - Exit gates (hard prerequisites)

| # | Gate | Runbook | Verify |
|---|------|---------|--------|
| 1 | Markdown L4 | [markdown-for-agents.md](../done/markdown-for-agents.md) + set `VERCEL_AUTOMATION_BYPASS_SECRET` in Vercel | `curl -sI -H 'Accept: text/markdown' https://useforgekit.dev/` → `text/markdown` |
| 2 | MCP Registry | [mcp-registry-publish.md](./mcp-registry-publish.md) | Registry API returns `dev.useforgekit/forgekit` |
| 3 | CDP Bazaar | [x402-discovery-checklist.md](./x402-discovery-checklist.md) | CDP validate `valid: true`; x402-list auto-import |
| 4 | Email routing | [email-routing.md](./email-routing.md) | Test email to `ops@useforgekit.dev` |
| 5 | Entity batch | [entity-submission-tracker.md](./entity-submission-tracker.md) | G2 + AlternativeTo + SaaSHub minimum |

Pre-flight script:

```bash
chmod +x scripts/discovery/verify-phase1-gates.sh
./scripts/discovery/verify-phase1-gates.sh
```

---

## Day 1 AM - Official MCP Registry (P0)

**09:00 - Probe suite**

```bash
curl -s https://useforgekit.dev/.well-known/mcp/server-card.json | jq .tools | length   # 11
curl -s -o /dev/null -w "%{http_code}" -X POST https://useforgekit.dev/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"initialize","id":1}'                              # 401
```

**09:30 - Publish** → [mcp-registry-publish.md](./mcp-registry-publish.md)

Passive: PulseMCP auto-ingests from registry. Email `hello@pulsemcp.com` if not listed by Day 7.

---

## Day 1 PM - Smithery + Glama (P0)

**Smithery** → [smithery-publish.md](./smithery-publish.md)  
**Gate:** Smithery page shows **11 tools** before Glama.

**Glama** → [glama-connector.md](./glama-connector.md)  
**Gate:** Status **Healthy** + tools introspected + `/.well-known/glama.json` claim.

---

## Day 2 - cursor.directory + agent directories (P1)

**cursor.directory** → [cursor-directory-submit.md](./cursor-directory-submit.md)  
**Agent dirs** → [agent-directories-submit.md](./agent-directories-submit.md)

- AgentNDX
- x402-list (after Bazaar settlement)
- llmstxt.site + llmstxt.info

---

## Days 3–5 - Secondary MCP directories (P1–P2)

| Day | Platform | URL |
|-----|----------|-----|
| 3 | mcp.so | https://mcp.so/submit |
| 4 | MCP Server Hub | https://mcpserverhub.net/submit |
| 5 | PulseMCP check | Email hello@ if not auto-listed |

**Defer:** MCPFind (requires npm package), awesome-mcp-servers PR (after Glama badge).

---

## Week 2 - Optimization

| Day | Task |
|-----|------|
| Mon | Smithery score ≥80; PulseMCP check |
| Tue | Tag `forgekit-agent-plugin` v1.0.0; `npx skills add` |
| Wed | awesome-mcp-servers PR |
| Thu | GitHub awesome-copilot external plugin issue |
| Fri | Claude plugin directory + [phase1-exit-audit.md](./phase1-exit-audit.md) |

See also: [week2-directory-optimize.md](./week2-directory-optimize.md)

---

## Verification email playbook

| Account type | Email |
|--------------|-------|
| Directory OTPs / verify links | `forgekitagentic@agentmail.to` |
| Platform logins (Smithery, Glama, cursor.directory) | Human email + 2FA |

Poll AgentMail:

```bash
curl -s -H "Authorization: Bearer $AGENTMAIL_API_KEY" \
  "https://api.agentmail.to/v0/inboxes/forgekitagentic%40agentmail.to/messages?limit=5"
```

Respond to OTPs within **4 hours**.

---

## Explicit non-goals (Phase 1)

- Anthropic Connectors Directory (OAuth 2.1 - defer)
- MCPFind (blocked until npm package)
- x402.org partners-data PR (sunsetted mid-2026)
- Phase 4 Show HN before P0 listings show 11 tools live
