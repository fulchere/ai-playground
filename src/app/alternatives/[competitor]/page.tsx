import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getCompetitor, getCompetitors } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getAlternativeLinks } from "@/lib/pseo/links";
import { migrationCodeExample } from "@/lib/pseo/templates";

type Props = { params: Promise<{ competitor: string }> };

export async function generateStaticParams() {
  return getCompetitors().map((c) => ({ competitor: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { competitor: slug } = await params;
  const c = getCompetitor(slug);
  if (!c) return {};
  return buildPseoMetadata({
    title: `ForgeKit Alternative to ${c.name}`,
    description: `Looking for a ${c.name} alternative? ForgeKit offers managed screenshots, PDFs, and QR codes with MCP support.`,
    path: `/alternatives/${slug}`,
  });
}

export default async function AlternativePage({ params }: Props) {
  const { competitor: slug } = await params;
  const competitor = getCompetitor(slug);
  if (!competitor) notFound();

  const migration = migrationCodeExample(competitor);
  const schema = webPage({
    name: `ForgeKit Alternative to ${competitor.name}`,
    description: competitor.verdict ?? "",
    path: `/alternatives/${slug}`,
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Alternatives", path: "/alternatives" },
        { name: competitor.name, path: `/alternatives/${slug}` },
      ]}
      title={`Best ${competitor.name} Alternative: ForgeKit`}
      tldr={competitor.verdict}
      lastVerified={competitor.lastVerified}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getAlternativeLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Why developers switch from {competitor.name}</h2>
        <ul>
          {competitor.weaknesses.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2>What ForgeKit adds</h2>
        <ul>
          <li>Unified API for screenshots, PDFs, OG images, QR codes, and link previews</li>
          <li>MCP server for AI agent integration</li>
          <li>Credit-based pricing with 250 free credits</li>
          <li>Async jobs for long-running captures</li>
          <li>OpenAPI spec and llms.txt for agent discovery</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2>Migration checklist</h2>
        <ol>
          <li>Create a ForgeKit account and generate an API key</li>
          <li>Replace {competitor.name} SDK calls with ForgeKit REST endpoints</li>
          <li>Map response formats (PNG, PDF, SVG) to your existing pipeline</li>
          <li>Update webhook handlers for async job completion</li>
          <li>Remove {competitor.name} infrastructure dependencies</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2>Code migration</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{migration.before}</pre>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{migration.after}</pre>
      </section>

      <section className="mt-8">
        <p>
          <Link href={`/comparisons/${slug}-vs-forgekit`} className="text-accent hover:underline">
            Read the full {competitor.name} vs ForgeKit comparison
          </Link>
        </p>
        <p className="mt-2">
          <Link href="/signup" className="text-accent hover:underline">
            Start free with ForgeKit
          </Link>
        </p>
      </section>
    </PageShell>
  );
}
