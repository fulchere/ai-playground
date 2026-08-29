# cursor.directory submit

Submit the ForgeKit agent plugin to [cursor.directory/plugins/new](https://cursor.directory/plugins/new).

**Primary path:** `/plugins/new` (not legacy `/mcp/new`) — auto-scans repo for `.mcp.json`, `skills/*/SKILL.md`, `rules/*.mdc`.

---

## Prerequisites

- [ ] Public GitHub repo: `forgekit-agent-plugin` (copy from `forgekit-agent-plugin/` in monorepo)
- [ ] Tag `v1.0.0`
- [ ] `.mcp.json` at repo root:

```json
{
  "mcpServers": {
    "forgekit": {
      "url": "https://useforgekit.dev/mcp",
      "headers": { "Authorization": "Bearer ${FORGEKIT_API_KEY}" }
    }
  }
}
```

---

## Steps

1. Sign in (GitHub OAuth) at https://cursor.directory/plugins/new
2. Paste repo URL → auto-scan
3. Submit → automated safety scan (Composer-2) → `safe` within minutes
4. If stuck >2 weeks: escalate via `marketplace-publishing@cursor.com`

---

## Repo structure

See `forgekit-agent-plugin/` in monorepo:

- `plugin.json`, `mcp.json`, `.mcp.json`
- `skills/` (4 skills)
- `rules/prefer-forgekit-captures.mdc`

---

## Status

- [x] Repo public on GitHub (`fulchere/forgekit-agent-plugin`)
- [x] v1.0.0 tagged
- [x] cursor.directory listing live ([forgekit](https://cursor.directory/plugins/forgekit))
