import Link from "next/link";
import { OPENAPI_SPEC } from "@/lib/openapi";
import { DocsPlaygroundTabs } from "@/components/docs/DocsPlaygroundTabs";
import { McpInstallSection } from "@/components/docs/McpInstallSection";
import { apiReferenceSchema, jsonLdScript } from "@/lib/seo/schema";

const ENDPOINTS = Object.entries(OPENAPI_SPEC.paths).map(([path, methods]) => ({
  path,
  methods: Object.keys(methods as object).join(", ").toUpperCase(),
  summary: Object.values(methods as Record<string, { summary?: string }>)[0]?.summary ?? "",
}));

const PLAYGROUND_ENTRIES = [
  {
    id: "qr",
    label: "QR",
    title: "Try QR",
    endpoint: "/api/v1/qr",
    method: "POST" as const,
    responseType: "image" as const,
    fields: [
      { name: "data", label: "Data", defaultValue: "https://useforgekit.dev" },
      { name: "size", label: "Size", type: "number", defaultValue: "256" },
      { name: "format", label: "Format", defaultValue: "png" },
    ],
    allowAnonymous: true,
  },
  {
    id: "og",
    label: "OG Image",
    title: "Try OG",
    endpoint: "/api/v1/og",
    method: "POST" as const,
    responseType: "image" as const,
    fields: [
      { name: "title", label: "Title", defaultValue: "Hello ForgeKit" },
      { name: "description", label: "Description", defaultValue: "Utility APIs" },
      { name: "template", label: "Template", defaultValue: "default" },
    ],
    allowAnonymous: true,
  },
  {
    id: "screenshot",
    label: "Screenshot",
    title: "Try screenshot",
    endpoint: "/api/v1/screenshot",
    method: "POST" as const,
    responseType: "async" as const,
    fields: [{ name: "url", label: "URL", defaultValue: "https://example.com" }],
    allowAnonymous: true,
  },
  {
    id: "link-preview",
    label: "Link preview",
    title: "Try link preview",
    endpoint: "/api/v1/link-preview",
    method: "GET" as const,
    responseType: "json" as const,
    fields: [{ name: "url", label: "URL", defaultValue: "https://useforgekit.dev" }],
    allowAnonymous: true,
  },
];

export default function DocsPage() {
  const schema = apiReferenceSchema();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
      />
      <h1 className="text-3xl font-bold">API Documentation</h1>
      <p className="mt-2 text-muted">
        REST API reference for ForgeKit. Try endpoints inline, no API key required for demo.
      </p>

      <div className="mt-8 flex flex-wrap gap-4">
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
        <Link
          href="/auth.md"
          className="rounded-lg border border-border px-4 py-2 text-sm hover:border-accent"
        >
          auth.md
        </Link>
        <a
          href="https://www.g2.com/products/forgekit/reviews"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-border px-4 py-2 text-sm hover:border-accent"
        >
          Review us on G2
        </a>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Authentication</h2>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-sm">
{`Authorization: Bearer fk_live_your_api_key`}
        </pre>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Interactive playground</h2>
        <p className="mt-2 text-sm text-muted">
          Demo calls use anonymous quota - no API key required.
        </p>
        <DocsPlaygroundTabs entries={PLAYGROUND_ENTRIES} />
      </section>

      <section className="mt-12 space-y-8">
        <h2 className="text-xl font-semibold">Endpoints</h2>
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
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">MCP Server</h2>
        <p className="mt-2 text-sm text-muted">
          AI agents connect via MCP at <code className="font-mono">/mcp</code>.
          Build tier API key or x402 USDC on Base (QR, OG, link preview).
        </p>
        <McpInstallSection />
      </section>
    </div>
  );
}
