import { MCP_INSTALL, getCursorDeeplink } from "@/lib/discovery/mcp-install.server";

export function McpInstallSection() {
  const cursorDeeplink = getCursorDeeplink();
  return (
    <section className="mt-12 space-y-8">
      <div>
        <h2 className="text-xl font-semibold">Connect via MCP</h2>
        <p className="mt-2 text-sm text-muted">
          Remote Streamable HTTP at{" "}
          <code className="font-mono">{MCP_INSTALL.mcpUrl}</code>. Use an API
          key (<code className="font-mono">fk_live_...</code>) or x402 USDC on
          Base for pay-per-call access without an account.
        </p>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h3 className="font-medium">Cursor</h3>
        <p className="mt-1 text-sm text-muted">
          Add to Cursor via deeplink or paste remote config in MCP settings.
        </p>
        <pre className="mt-3 overflow-x-auto rounded border border-border bg-card p-3 font-mono text-xs">
{`{
  "mcpServers": {
    "forgekit": {
      "url": "${MCP_INSTALL.mcpUrl}",
      "headers": { "Authorization": "Bearer \${FORGEKIT_API_KEY}" }
    }
  }
}`}
        </pre>
        <a
          href={cursorDeeplink}
          className="mt-3 inline-block text-sm text-accent hover:underline"
        >
          Add to Cursor (deeplink)
        </a>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h3 className="font-medium">Claude Code</h3>
        <p className="mt-1 text-sm text-muted">
          Add to <code className="font-mono">~/.claude/config.toml</code> or
          project <code className="font-mono">.mcp.json</code>.
        </p>
        <pre className="mt-3 overflow-x-auto rounded border border-border bg-card p-3 font-mono text-xs whitespace-pre">
{MCP_INSTALL.claudeCodeToml}
        </pre>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h3 className="font-medium">VS Code / Official MCP Registry</h3>
        <p className="mt-1 text-sm text-muted">{MCP_INSTALL.vscodeNote}</p>
        <p className="mt-2 font-mono text-xs text-muted">
          Registry namespace: {MCP_INSTALL.registryName}
        </p>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h3 className="font-medium">Discovery manifests</h3>
        <ul className="mt-2 list-inside list-disc text-sm text-muted">
          <li>
            <a href={MCP_INSTALL.serverCard} className="text-accent hover:underline">
              server-card.json
            </a>{" "}
            (SEP-1649 static tools)
          </li>
          <li>
            <a href={MCP_INSTALL.agentJson} className="text-accent hover:underline">
              agent.json
            </a>{" "}
            (x402 price map)
          </li>
          <li>
            <a href="/auth.md" className="text-accent hover:underline">
              auth.md
            </a>{" "}
            (registration flow)
          </li>
        </ul>
      </div>
    </section>
  );
}
