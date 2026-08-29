import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { article, jsonLdScript } from "@/lib/seo/schema";
import { getIntegration, getIntegrations } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getIntegrationLinks } from "@/lib/pseo/links";
import { COMMUNITY_TIPS } from "@/lib/pseo/templates";

type Props = { params: Promise<{ tech: string }> };

export async function generateStaticParams() {
  return getIntegrations().map((i) => ({ tech: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tech: slug } = await params;
  const i = getIntegration(slug);
  if (!i) return {};
  return buildPseoMetadata({
    title: `ForgeKit + ${i.name} Integration Guide`,
    description: i.description,
    path: `/integrations/${slug}`,
  });
}

export default async function IntegrationPage({ params }: Props) {
  const { tech: slug } = await params;
  const integration = getIntegration(slug);
  if (!integration) notFound();

  const schema = article({
    headline: `ForgeKit ${integration.name} Integration`,
    description: integration.description,
    path: `/integrations/${slug}`,
    dateModified: "2026-02-01",
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Integrations", path: "/integrations" },
        { name: integration.name, path: `/integrations/${slug}` },
      ]}
      title={`ForgeKit + ${integration.name}`}
      tldr={integration.description}
      lastVerified="2026-02-01"
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getIntegrationLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Architecture</h2>
        <p>
          Connect ForgeKit utility APIs to {integration.name} for screenshot capture, PDF generation,
          and QR code creation. Use async jobs for long-running operations and webhooks for completion callbacks.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{`[Your ${integration.name} App] → ForgeKit API → [Screenshot/PDF/QR Output]
                      ↓
              Async Job Queue → Webhook callback`}</pre>
      </section>

      <section className="mt-8">
        <h2>Quick start</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{`// Install and configure
const FORGEKIT_KEY = process.env.FORGEKIT_API_KEY;

async function captureScreenshot(url: string) {
  const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${FORGEKIT_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });
  return res.json();
}`}</pre>
      </section>

      <section className="mt-8">
        <h2>Common patterns</h2>
        <ol>
          <li><strong>On-demand capture:</strong> User action triggers ForgeKit API call</li>
          <li><strong>Scheduled refresh:</strong> Cron job re-captures pages weekly</li>
          <li><strong>Webhook pipeline:</strong> Async job completes → webhook updates your database</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2>Deployment notes</h2>
        <ul>
          <li>Store FORGEKIT_API_KEY in environment variables</li>
          <li>Use async jobs for pages with heavy JavaScript</li>
          <li>Cache screenshot URLs in your database or CDN</li>
          <li>Rate limit user-triggered captures to control costs</li>
        </ul>
      </section>

      {integration.starterRepo && (
        <section className="mt-8">
          <h2>Starter template</h2>
          <p>
            GitHub starter: <code>{integration.starterRepo}</code>. Clone and deploy with your API key.
          </p>
        </section>
      )}

      <section className="mt-8">
        <h2>Community tips</h2>
        <ul>
          {COMMUNITY_TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <p>
          <Link href="/docs" className="text-accent hover:underline">API documentation</Link>
          {" · "}
          <Link href="/signup" className="text-accent hover:underline">Get API key</Link>
        </p>
      </section>
    </PageShell>
  );
}
