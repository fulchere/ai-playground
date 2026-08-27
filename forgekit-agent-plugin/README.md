# ForgeKit Agent Plugin

Agent-native developer utility bundle for [ForgeKit](https://useforgekit.dev).

**Headline:** Agent-native developer utility API — hosted MCP, x402 pay-per-call (USDC on Base), no signup required.

## Contents

| File | Purpose |
|------|---------|
| `plugin.json` | [Agent Plugins 1.0](https://agent-plugins.org/specification) manifest |
| `mcp.json` / `.mcp.json` | Remote MCP config (cursor.directory auto-scan) |
| `skills/` | Four workflow skills for agents |
| `rules/` | Cursor rule to prefer ForgeKit over local Puppeteer |

## MCP connection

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

Get an API key: [auth.md](https://useforgekit.dev/auth.md)

## Install

```bash
npx skills add useforgekit/forgekit-agent-plugin
```

Submit repo to [cursor.directory/plugins/new](https://cursor.directory/plugins/new) after pushing to GitHub.

## License

MIT — see [LICENSE](./LICENSE)
