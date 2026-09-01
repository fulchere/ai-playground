"use client";

import { useState } from "react";
import Link from "next/link";
import { PseoHubFooter } from "@/components/pseo/UtilityCta";

const FILTER_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "framework", label: "Framework" },
  { id: "serverless", label: "Serverless" },
  { id: "ai", label: "AI / MCP" },
  { id: "workflow", label: "Workflow" },
  { id: "ci-cd", label: "CI/CD" },
] as const;

const MCP_SLUGS = ["cursor", "claude", "langchain", "openai", "vercel-ai"];

type IntegrationItem = {
  slug: string;
  name: string;
  category: string;
};

export function IntegrationsHubContent({
  integrations,
}: {
  integrations: IntegrationItem[];
}) {
  const [filter, setFilter] = useState<string>("all");
  const mcpItems = integrations.filter((i) => MCP_SLUGS.includes(i.slug));
  const filtered =
    filter === "all"
      ? integrations
      : integrations.filter((i) => i.category === filter);

  const byCategory = filtered.reduce<Record<string, IntegrationItem[]>>((acc, i) => {
    (acc[i.category] ??= []).push(i);
    return acc;
  }, {});

  return (
    <>
      <section>
        <h2>Integrate ForgeKit anywhere</h2>
        <p>
          ForgeKit is a REST API with MCP support. These guides cover architecture patterns,
          deployment notes, and starter templates for popular stacks.
        </p>
      </section>

      {mcpItems.length > 0 && (
        <section className="mt-8">
          <h2>AI agents &amp; MCP</h2>
          <p className="text-sm text-muted">
            Connect Cursor, Claude, or custom agents via MCP at{" "}
            <code className="font-mono">/mcp</code>.
          </p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {mcpItems.map((i) => (
              <li key={i.slug}>
                <Link
                  href={`/integrations/${i.slug}`}
                  className="rounded-md border border-border px-3 py-1.5 text-sm hover:border-accent"
                >
                  {i.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        {FILTER_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
              filter === cat.id
                ? "bg-card font-medium text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {Object.entries(byCategory).map(([cat, items]) => (
        <section key={cat} id={`cat-${cat}`} className="mt-8 scroll-mt-16">
          <h2 className="capitalize">{cat.replace(/-/g, " ")}</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <li key={i.slug}>
                <Link
                  prefetch={false}
                  href={`/integrations/${i.slug}`}
                  className="text-accent hover:underline"
                >
                  {i.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-8">
        <h2>Which integration mode?</h2>
        <dl className="mt-4 space-y-4 text-sm">
          <div>
            <dt className="font-medium">REST API</dt>
            <dd className="text-muted">
              Server-side automation, webhooks, and production pipelines. Requires an API key.
            </dd>
          </div>
          <div>
            <dt className="font-medium">MCP server</dt>
            <dd className="text-muted">
              Agent-native tool discovery for Cursor and Claude. See AI / MCP integrations above.
            </dd>
          </div>
          <div>
            <dt className="font-medium">x402 USDC</dt>
            <dd className="text-muted">
              Pay per call with USDC on Base for QR, OG, and link preview — no account required.
            </dd>
          </div>
        </dl>
      </section>

      <PseoHubFooter
        primaryHref="/signup?ref=integration"
        primaryLabel="Get API key"
        secondaryLinks={[
          { href: "/docs", label: "API docs" },
          { href: "/workflows", label: "Workflow templates" },
        ]}
      />
    </>
  );
}
