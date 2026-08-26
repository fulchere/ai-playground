import Link from "next/link";
import { OPENAPI_SPEC } from "@/lib/openapi";

const ENDPOINTS = Object.entries(OPENAPI_SPEC.paths).map(([path, methods]) => ({
  path,
  methods: Object.keys(methods as object).join(", ").toUpperCase(),
  summary: Object.values(methods as Record<string, { summary?: string }>)[0]?.summary ?? "",
}));

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold">API Documentation</h1>
      <p className="mt-2 text-muted">
        REST API reference for ForgeKit. OpenAPI 3.1 spec available.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          href="/openapi.json"
          className="rounded-lg border border-border px-4 py-2 text-sm hover:border-accent"
        >
          Download OpenAPI spec
        </Link>
        <Link
          href="/llms.txt"
          className="rounded-lg border border-border px-4 py-2 text-sm hover:border-accent"
        >
          llms.txt
        </Link>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Authentication</h2>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-sm">
{`Authorization: Bearer fk_live_your_api_key`}
        </pre>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Endpoints</h2>
        <div className="mt-4 space-y-4">
          {ENDPOINTS.map((ep) => (
            <div key={ep.path} className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <span className="rounded bg-accent/20 px-2 py-0.5 font-mono text-xs text-accent">
                  {ep.methods}
                </span>
                <code className="font-mono text-sm">/api/v1{ep.path}</code>
              </div>
              <p className="mt-2 text-sm text-muted">{ep.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Try It — QR Code</h2>
        <p className="mt-2 text-sm text-muted">
          Use the{" "}
          <Link href="/tools/qr" className="text-accent hover:underline">
            QR Code tool
          </Link>{" "}
          for an interactive playground.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">MCP Server</h2>
        <p className="mt-2 text-sm text-muted">
          AI agents can connect via MCP at{" "}
          <code className="font-mono">/mcp</code>. Requires Build tier ($49/mo) or x402 payment.
        </p>
      </section>
    </div>
  );
}
