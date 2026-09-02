import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SIGNUP_CREDITS } from "@/lib/pricing";
import { paygUsdForScreenshots } from "@/lib/marketing/billing-copy";
import { PageShell } from "@/components/seo/PageShell";
import { UtilityCta } from "@/components/pseo/UtilityCta";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webPage, faqPage, jsonLdScript } from "@/lib/seo/schema";
import { getBestApiEntries, getBestApiEntry } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getBestApiLinks } from "@/lib/pseo/links";
import { bestApiCodeExample } from "@/lib/pseo/templates";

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
  const code = bestApiCodeExample(utility, language);
  const lastVerified = entry.lastVerified ?? "2026-09-02";
  const schema = [
    webPage({
      name: entry.title,
      description: entry.description,
      path: `/best-api/${utility}/${language}`,
    }),
    ...(entry.faqs?.length
      ? [faqPage(entry.faqs, `/best-api/${utility}/${language}`)]
      : []),
  ];


  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Best API", path: "/best-api" },
        { name: entry.title, path: `/best-api/${utility}/${language}` },
      ]}
      title={entry.title}
      tldr={entry.description}
      disclaimer="Comparison table uses illustrative catalog estimates — verify pricing and setup time for your workload."
      lastVerified={lastVerified}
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
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{code}</pre>
      </section>

      <section className="mt-8">
        <h2>Why ForgeKit for {langName}</h2>
        <ul>
          <li>REST API works with any {langName} HTTP client</li>
          <li>OpenAPI spec for code generation</li>
          <li>Async jobs for long-running operations</li>
          <li>{SIGNUP_CREDITS.toLocaleString()} free credits to start</li>
          <li>REST API with OpenAPI; optional MCP for Cursor and Claude Code</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2>Comparison</h2>
        <p className="text-sm text-muted">Illustrative catalog comparison — not independent benchmarks.</p>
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
            <tr className="border-b border-border/50"><td className="py-2">Cost at 10K/mo</td><td>{entry.benchmarks?.costAt10k ?? paygUsdForScreenshots(10_000) + " PAYG"}</td><td>$100+ infra</td></tr>
          </tbody>
        </table>
      </section>

      {entry.faqs && entry.faqs.length > 0 && (
        <section className="mt-8">
          <h2>FAQ</h2>
          {entry.faqs.map((faq) => (
            <div key={faq.question} className="mt-4">
              <h3 className="text-base font-semibold">{faq.question}</h3>
              <p className="mt-1 text-muted">{faq.answer}</p>
            </div>
          ))}
        </section>
      )}

      <UtilityCta utility="screenshot" refTag="best-api" />
    </PageShell>
  );
}
