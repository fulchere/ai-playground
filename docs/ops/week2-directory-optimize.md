# Week 2 — Directory optimization

Run after Week 1 P0 listings are live. See [phase1-mcp-directory-runbook.md](./phase1-mcp-directory-runbook.md).

---

## Monday — Smithery + PulseMCP

### Smithery score optimization (target ≥80)

- [ ] Complete listing description with headline: *Agent-native developer utility API — hosted MCP, x402 pay-per-call (USDC on Base), no signup required.*
- [ ] Link homepage + GitHub repo
- [ ] Verify config-schema renders API key field
- [ ] Re-scan if tools dropped below 11

### PulseMCP

```bash
curl -s "https://www.pulsemcp.com/api/servers?search=forgekit" | jq .
# Or browse https://www.pulsemcp.com/servers
```

If not listed by Day 7 after Registry publish:

```
To: hello@pulsemcp.com
Subject: Registry listing not ingested — dev.useforgekit/forgekit

Published to Official MCP Registry as dev.useforgekit/forgekit.
MCP endpoint: https://useforgekit.dev/mcp
server-card: https://useforgekit.dev/.well-known/mcp/server-card.json
```

---

## Tuesday — Plugin release

```bash
# In forgekit-agent-plugin repo (after push to GitHub)
git tag v1.0.0 && git push origin v1.0.0
npx skills add useforgekit/forgekit-agent-plugin
```

---

## Wednesday — awesome-mcp-servers PR

**Prerequisite:** Glama badge live + connector claimed.

PR to https://github.com/punkpeye/awesome-mcp-servers

```markdown
- [ForgeKit](https://useforgekit.dev) — Agent-native utility MCP (screenshot, PDF, OG, QR, ShipPack). x402 USDC on Base. [Smithery](...) [Glama badge](...)
```

---

## Thursday — awesome-copilot issue

https://github.com/github/awesome-copilot/issues/new?template=external-plugin.yml

- Repo: `useforgekit/forgekit-agent-plugin`
- MCP remote: `https://useforgekit.dev/mcp`

---

## Friday — Claude directory + exit audit

1. https://claude.ai/admin-settings/directory/submissions/plugins/new
2. Run [phase1-exit-audit.md](./phase1-exit-audit.md)
3. Log metrics baseline

---

## Status

- [ ] Smithery score ≥80
- [ ] v1.0.0 tagged
- [ ] awesome-mcp-servers PR open/merged
- [ ] awesome-copilot issue filed
- [ ] Claude directory submitted
- [ ] Exit audit complete
