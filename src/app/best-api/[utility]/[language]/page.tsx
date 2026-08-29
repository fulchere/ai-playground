import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getBestApiEntries, getBestApiEntry } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getBestApiLinks } from "@/lib/pseo/links";

type Props = { params: Promise<{ utility: string; language: string }> };

export async function generateStaticParams() {
  return getBestApiEntries().map((e) => ({
    utility: e.utility,
    language: e.language,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { utility, language } = await params;
  const entry = getBestApiEntry(utility, language);
  if (!entry) return {};
  return buildPseoMetadata({
    title: entry.title,
    description: entry.description,
    path: `/best-api/${utility}/${language}`,
  });
}

export default async function BestApiPage({ params }: Props) {
  const { utility, language } = await params;
  const entry = getBestApiEntry(utility, language);
  if (!entry) notFound();

  const langName = language === "nodejs" ? "Node.js" : language === "csharp" ? "C#" : language.charAt(0).toUpperCase() + language.slice(1);
  const schema = webPage({
    name: entry.title,
    description: entry.description,
    path: `/best-api/${utility}/${language}`,
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Best API", path: "/best-api" },
        { name: entry.title, path: `/best-api/${utility}/${language}` },
      ]}
      title={entry.title}
      tldr={entry.description}
      relatedLinksSlot={
        <RelatedLinksSection
          loader={() => getBestApiLinks(utility, language)}
        />
      }
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Overview</h2>
        <p>
          Choosing a {utility.replace(/-/g, " ")} for {langName} projects? ForgeKit provides a unified REST API
          with {langName} code examples, OpenAPI spec, and MCP tools for AI agents.
        </p>
      </section>

      <section className="mt-8">
        <h2>{langName} example</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{language === "python" ? `import requests

resp = requests.post(
    "https://useforgekit.dev/api/v1/screenshot",
    headers={"Authorization": "Bearer fk_live_..."},
    json={"url": "https://example.com", "width": 1280},
)
print(resp.json())` : `const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
  method: "POST",
  headers: {
    Authorization: "Bearer fk_live_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ url: "https://example.com", width: 1280 }),
});
const data = await res.json();`}</pre>
      </section>

      <section className="mt-8">
        <h2>Why ForgeKit for {langName}</h2>
        <ul>
          <li>REST API works with any {langName} HTTP client</li>
          <li>OpenAPI spec for code generation</li>
          <li>Async jobs for long-running operations</li>
          <li>250 free credits to start</li>
          <li>MCP server for AI agent integration</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2>Comparison</h2>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Criteria</th>
              <th className="py-2 text-left">ForgeKit</th>
              <th className="py-2 text-left">Self-hosted</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50"><td className="py-2">Setup time</td><td>5 min</td><td>Hours–days</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Maintenance</td><td>None</td><td>Chrome updates, scaling</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Cost at 10K/mo</td><td>$49</td><td>$100+ infra</td></tr>
          </tbody>
        </table>
      </section>

      <section className="mt-8">
        <p>
          <Link href="/docs" className="text-accent hover:underline">Full API docs</Link>
          {" · "}
          <Link href="/signup" className="text-accent hover:underline">Start free</Link>
        </p>
      </section>
    </PageShell>
  );
}
