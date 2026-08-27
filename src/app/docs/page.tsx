import Link from "next/link";
import { Suspense } from "react";
import { OPENAPI_SPEC } from "@/lib/openapi";
import { ApiPlayground } from "@/components/docs/ApiPlayground";
import { McpInstallSection } from "@/components/docs/McpInstallSection";
import { TestimonialsStrip } from "@/components/testimonials/TestimonialsStrip";
import { apiReferenceSchema, jsonLdScript } from "@/lib/seo/schema";

const ENDPOINTS = Object.entries(OPENAPI_SPEC.paths).map(([path, methods]) => ({
  path,
  methods: Object.keys(methods as object).join(", ").toUpperCase(),
  summary: Object.values(methods as Record<string, { summary?: string }>)[0]?.summary ?? "",
}));

const PLAYGROUNDS: Record<
  string,
  {
    endpoint: string;
    method: "GET" | "POST";
    responseType: "image" | "json" | "async";
    fields: Array<{ name: string; label: string; type?: string; defaultValue?: string }>;
  }
> = {
  "/qr": {
    endpoint: "/api/v1/qr",
    method: "POST",
    responseType: "image",
    fields: [
      { name: "data", label: "Data", defaultValue: "https://useforgekit.dev" },
      { name: "size", label: "Size", type: "number", defaultValue: "256" },
      { name: "format", label: "Format", defaultValue: "png" },
    ],
  },
  "/og": {
    endpoint: "/api/v1/og",
    method: "POST",
    responseType: "image",
    fields: [
      { name: "title", label: "Title", defaultValue: "Hello ForgeKit" },
      { name: "description", label: "Description", defaultValue: "Utility APIs" },
      { name: "template", label: "Template", defaultValue: "default" },
    ],
  },
  "/screenshot": {
    endpoint: "/api/v1/screenshot",
    method: "POST",
    responseType: "async",
    fields: [{ name: "url", label: "URL", defaultValue: "https://example.com" }],
  },
  "/link-preview": {
    endpoint: "/api/v1/link-preview",
    method: "GET",
    responseType: "json",
    fields: [{ name: "url", label: "URL", defaultValue: "https://useforgekit.dev" }],
  },
};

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

      <TestimonialsStrip />

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Authentication</h2>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-sm">
{`Authorization: Bearer fk_live_your_api_key`}
        </pre>
      </section>

      <section className="mt-12 space-y-12">
        <h2 className="text-xl font-semibold">Endpoints</h2>
        {ENDPOINTS.map((ep) => {
          const pg = PLAYGROUNDS[ep.path];
          return (
            <div key={ep.path} className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <span className="rounded bg-accent/20 px-2 py-0.5 font-mono text-xs text-accent">
                  {ep.methods}
                </span>
                <code className="font-mono text-sm">/api/v1{ep.path}</code>
              </div>
              <p className="mt-2 text-sm text-muted">{ep.summary}</p>
              {pg ? (
                <div className="mt-6">
                  <Suspense fallback={<p className="text-sm text-muted">Loading playground…</p>}>
                    <ApiPlayground
                      title="Try it"
                      endpoint={pg.endpoint}
                      method={pg.method}
                      fields={pg.fields}
                      responseType={pg.responseType}
                      allowAnonymous
                    />
                  </Suspense>
                </div>
              ) : null}
            </div>
          );
        })}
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
