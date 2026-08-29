import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getIntegrations } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "ForgeKit Integrations: Next.js, Express, Django & More",
  description: "Integration guides for 100+ frameworks and platforms. Quick starts, code patterns, and starter templates.",
  path: "/integrations",
});

export default function IntegrationsHubPage() {
  const integrations = getIntegrations();
  const byCategory = integrations.reduce<Record<string, typeof integrations>>((acc, i) => {
    (acc[i.category] ??= []).push(i);
    return acc;
  }, {});

  const schema = webPage({
    name: "ForgeKit Integrations",
    description: "Connect ForgeKit to your stack.",
    path: "/integrations",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Integrations", path: "/integrations" }]}
      title="Integrations"
      tldr="Connect ForgeKit screenshot, PDF, and QR APIs to your framework, serverless platform, or AI agent stack."
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Integrate ForgeKit anywhere</h2>
        <p>
          ForgeKit is a REST API. It works with any language or framework that can make HTTP requests.
          These guides cover architecture patterns, deployment notes, and starter templates for popular stacks.
        </p>
      </section>

      {Object.entries(byCategory).map(([cat, items]) => (
        <section key={cat} className="mt-8">
          <h2 className="capitalize">{cat}</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <li key={i.slug}>
                <Link prefetch={false} href={`/integrations/${i.slug}`} className="text-accent hover:underline">{i.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PageShell>
  );
}
