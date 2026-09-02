import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { IntegrationCta } from "@/components/pseo/IntegrationCta";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { article, faqPage, jsonLdScript } from "@/lib/seo/schema";
import { getIntegration, getIntegrations } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getIntegrationLinks } from "@/lib/pseo/links";
import {
  integrationPatterns,
  integrationQuickStart,
  STARTER_REPO_URLS,
} from "@/lib/pseo/templates";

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

  const patterns = integrationPatterns(integration.category);
  const quickStart = integrationQuickStart(
    integration.slug,
    integration.name,
    integration.category,
  );
  const starterUrl = integration.starterRepo
    ? STARTER_REPO_URLS[integration.starterRepo]
    : null;
  const lastVerified = integration.lastVerified ?? "2026-09-02";

  const schema = [
    article({
      headline: `ForgeKit ${integration.name} Integration`,
      description: integration.description,
      path: `/integrations/${slug}`,
      dateModified: lastVerified,
    }),
    ...(integration.faqs?.length
      ? [faqPage(integration.faqs, `/integrations/${slug}`)]
      : []),
  ];

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Integrations", path: "/integrations" },
        { name: integration.name, path: `/integrations/${slug}` },
      ]}
      title={`ForgeKit + ${integration.name}`}
      tldr={integration.description}
      disclaimer="Quick-start snippets are illustrative REST examples — adapt to your stack's HTTP client and auth patterns."
      lastVerified={lastVerified}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getIntegrationLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Architecture</h2>
        <p>
          Connect ForgeKit utility APIs to {integration.name} for screenshot capture, PDF generation,
          and QR code creation. Use async jobs for long-running operations and poll job status for completion.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{`[Your ${integration.name} App] → ForgeKit API → [Screenshot/PDF/QR Output]
                      ↓
              Async Job Queue → Webhook callback`}</pre>
      </section>

      <section className="mt-8">
        <h2>Quick start</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{quickStart}</pre>
      </section>

      <IntegrationCta integration={integration.name} placement="quick_start" />

      <section className="mt-8">
        <h2>Common patterns</h2>
        <ul>
          {patterns.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {integration.faqs?.length ? (
          <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{quickStart}</pre>
        ) : null}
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

      {starterUrl && (
        <section className="mt-8">
          <h2>Starter template</h2>
          <p>
            <Link href={starterUrl} className="text-accent hover:underline" target="_blank" rel="noopener noreferrer">
              {integration.starterRepo} on GitHub
            </Link>
            {" — "}clone and deploy with your API key.
          </p>
        </section>
      )}

      {integration.faqs && integration.faqs.length > 0 && (
        <section className="mt-8">
          <h2>FAQ</h2>
          {integration.faqs.map((faq) => (
            <div key={faq.question} className="mt-4">
              <h3 className="text-base font-semibold">{faq.question}</h3>
              <p className="mt-1 text-muted">{faq.answer}</p>
            </div>
          ))}
        </section>
      )}
    </PageShell>
  );
}
