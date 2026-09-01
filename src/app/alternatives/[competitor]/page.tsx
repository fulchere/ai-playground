import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { AlternativeCta } from "@/components/pseo/AlternativeCta";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { faqPage, webPage, jsonLdScript } from "@/lib/seo/schema";
import { getCompetitor, getCompetitors } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getAlternativeLinks } from "@/lib/pseo/links";
import {
  alternativeFeatureMapping,
  alternativeMigrationSteps,
  alternativePainPoints,
  alternativeTldr,
  migrationCodeExample,
  otherAlternatives,
} from "@/lib/pseo/templates";

type Props = { params: Promise<{ competitor: string }> };

export async function generateStaticParams() {
  return getCompetitors().map((c) => ({ competitor: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { competitor: slug } = await params;
  const c = getCompetitor(slug);
  if (!c) return {};
  return buildPseoMetadata({
    title: `Best ${c.name} Alternative (2026)`,
    description: `Looking for a ${c.name} alternative? Migration checklist, feature mapping, and code examples for switching to ForgeKit.`,
    path: `/alternatives/${slug}`,
  });
}

export default async function AlternativePage({ params }: Props) {
  const { competitor: slug } = await params;
  const competitor = getCompetitor(slug);
  if (!competitor) notFound();

  const migration = migrationCodeExample(competitor);
  const painPoints = alternativePainPoints(competitor);
  const others = otherAlternatives(competitor);
  const mapping = alternativeFeatureMapping(competitor);
  const steps = alternativeMigrationSteps(competitor);
  const migrationFaqs =
    competitor.faqs?.filter((f) =>
      /migrat|switch|move|replace/i.test(f.question),
    ) ?? competitor.faqs?.slice(0, 2) ?? [];

  const schema = [
    webPage({
      name: `ForgeKit Alternative to ${competitor.name}`,
      description: alternativeTldr(competitor),
      path: `/alternatives/${slug}`,
    }),
    ...(competitor.faqs?.length
      ? [faqPage(competitor.faqs, `/alternatives/${slug}`)]
      : []),
  ];

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Alternatives", path: "/alternatives" },
        { name: competitor.name, path: `/alternatives/${slug}` },
      ]}
      title={`Best ${competitor.name} Alternative: ForgeKit`}
      tldr={alternativeTldr(competitor)}
      lastVerified={competitor.lastVerified}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getAlternativeLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>What {competitor.name} does well</h2>
        <p className="text-sm text-muted">Before you switch — where the incumbent still fits.</p>
        <ul className="mt-2">
          {competitor.strengths.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2>Why developers switch from {competitor.name}</h2>
        <ul>
          {painPoints.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>

      {others.length > 0 && (
        <section className="mt-8">
          <h2>Other alternatives worth considering</h2>
          <ul>
            {others.map((alt) => (
              <li key={alt.slug}>
                <Link href={alt.href} className="text-accent hover:underline">
                  {alt.name}
                </Link>
                {" — "}
                <span className="text-muted">{alt.bestFor}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2>Feature mapping to ForgeKit</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[28rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 text-left">Capability</th>
                <th className="py-2 text-left">ForgeKit</th>
              </tr>
            </thead>
            <tbody>
              {mapping.map((row) => (
                <tr key={row.competitor} className="border-b border-border/50">
                  <td className="py-2">{row.competitor}</td>
                  <td className="py-2 font-mono text-xs">{row.forgekit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted">
          Full pricing and benchmark tables:{" "}
          <Link href={`/comparisons/${slug}-vs-forgekit`} className="text-accent hover:underline">
            {competitor.name} vs ForgeKit comparison
          </Link>
          .
        </p>
      </section>

      <section className="mt-8">
        <h2>Migration checklist</h2>
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <AlternativeCta
        competitor={competitor.name}
        comparisonHref={`/comparisons/${slug}-vs-forgekit`}
        placement="post_checklist"
      />

      <section className="mt-8">
        <h2>Code migration</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{migration.before}</pre>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{migration.after}</pre>
      </section>

      {migrationFaqs.length > 0 && (
        <section className="mt-8">
          <h2>Migration FAQ</h2>
          {migrationFaqs.map((faq) => (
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
