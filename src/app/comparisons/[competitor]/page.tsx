import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { ComparisonCta } from "@/components/pseo/ComparisonCta";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { comparisonPage, jsonLdScript } from "@/lib/seo/schema";
import { getCompetitor, getCompetitors, THREE_WAY_COMPARISONS } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getComparisonLinks } from "@/lib/pseo/links";
import {
  comparisonTableRows,
  migrationCodeExample,
  pricingComparison,
} from "@/lib/pseo/templates";

type Props = { params: Promise<{ competitor: string }> };

function isThreeWay(slug: string): boolean {
  return /^.+-.+-vs-forgekit$/.test(slug) && slug.split("-vs-").length === 3;
}

export async function generateStaticParams() {
  const twoWay = getCompetitors().map((c) => ({
    competitor: `${c.slug}-vs-forgekit`,
  }));
  const threeWay = THREE_WAY_COMPARISONS.map(({ a, b }) => ({
    competitor: `${a}-vs-${b}-vs-forgekit`,
  }));
  return [...twoWay, ...threeWay];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { competitor: param } = await params;

  if (isThreeWay(param)) {
    const match = param.match(/^(.+)-vs-(.+)-vs-forgekit$/);
    if (!match) return {};
    const a = getCompetitor(match[1]);
    const b = getCompetitor(match[2]);
    if (!a || !b) return {};
    return buildPseoMetadata({
      title: `${a.name} vs ${b.name} vs ForgeKit (2026)`,
      description: `Three-way comparison of ${a.name}, ${b.name}, and ForgeKit.`,
      path: `/comparisons/${param}`,
    });
  }

  const slug = param.replace(/-vs-forgekit$/, "");
  const c = getCompetitor(slug);
  if (!c) return {};
  return buildPseoMetadata({
    title: `${c.name} vs ForgeKit: Comparison (2026)`,
    description: `Compare ${c.name} and ForgeKit on pricing, speed, features, and developer experience.`,
    path: `/comparisons/${param}`,
  });
}

function ThreeWayPage({ param, aSlug, bSlug }: { param: string; aSlug: string; bSlug: string }) {
  const a = getCompetitor(aSlug)!;
  const b = getCompetitor(bSlug)!;
  const rowsA = comparisonTableRows(a).slice(0, 6);
  const rowsB = comparisonTableRows(b).slice(0, 6);
  const schema = comparisonPage({
    title: `${a.name} vs ${b.name} vs ForgeKit`,
    description: `Compare ${a.name}, ${b.name}, and ForgeKit.`,
    path: `/comparisons/${param}`,
    competitors: [{ name: a.name }, { name: b.name }, { name: "ForgeKit" }],
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Comparisons", path: "/comparisons" },
        { name: `${a.name} vs ${b.name} vs ForgeKit`, path: `/comparisons/${param}` },
      ]}
      title={`${a.name} vs ${b.name} vs ForgeKit`}
      tldr={`${a.name} for self-hosted automation. ${b.name} for ${b.category}. ForgeKit for managed utility APIs with MCP.`}
      lastVerified="2026-02-01"
      schemaScript={jsonLdScript(schema)}
      demo={<LiveApiDemo endpoint="/api/v1/screenshot" title="Test ForgeKit capture" />}
    >
      <section>
        <h2>Three-way comparison</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Feature</th>
              <th className="py-2 text-left">{a.name}</th>
              <th className="py-2 text-left">{b.name}</th>
              <th className="py-2 text-left">ForgeKit</th>
            </tr>
          </thead>
          <tbody>
            {rowsA.map((row, i) => (
              <tr key={row.feature} className="border-b border-border/50">
                <td className="py-2">{row.feature}</td>
                <td className="py-2">{String(row.competitor)}</td>
                <td className="py-2">{String(rowsB[i]?.competitor ?? "-")}</td>
                <td className="py-2">{String(row.forgekit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>
      <section className="mt-8">
        <p>
          <Link href={`/comparisons/${aSlug}-vs-forgekit`} className="text-accent hover:underline">{a.name} vs ForgeKit</Link>
          {" · "}
          <Link href={`/comparisons/${bSlug}-vs-forgekit`} className="text-accent hover:underline">{b.name} vs ForgeKit</Link>
        </p>
      </section>
    </PageShell>
  );
}

export default async function ComparisonPage({ params }: Props) {
  const { competitor: param } = await params;

  if (isThreeWay(param)) {
    const match = param.match(/^(.+)-vs-(.+)-vs-forgekit$/);
    if (!match) notFound();
    const a = getCompetitor(match[1]);
    const b = getCompetitor(match[2]);
    if (!a || !b) notFound();
    return <ThreeWayPage param={param} aSlug={match[1]} bSlug={match[2]} />;
  }

  const slug = param.replace(/-vs-forgekit$/, "");
  const competitor = getCompetitor(slug);
  if (!competitor) notFound();

  const rows = comparisonTableRows(competitor);
  const pricing = pricingComparison(competitor);
  const migration = migrationCodeExample(competitor);

  const schema = comparisonPage({
    title: `${competitor.name} vs ForgeKit`,
    description: competitor.verdict ?? "",
    path: `/comparisons/${param}`,
    competitors: [{ name: competitor.name }, { name: "ForgeKit" }],
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Comparisons", path: "/comparisons" },
        { name: `${competitor.name} vs ForgeKit`, path: `/comparisons/${param}` },
      ]}
      title={`${competitor.name} vs ForgeKit`}
      tldr={competitor.verdict}
      lastVerified={competitor.lastVerified}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getComparisonLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
      demo={<LiveApiDemo endpoint="/api/v1/screenshot" title="Compare output with ForgeKit" />}
    >
      <ComparisonCta competitor={competitor.name} placement="above_fold" />
      <section>
        <h2>Feature comparison</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Feature</th>
              <th className="py-2 text-left">ForgeKit</th>
              <th className="py-2 text-left">{competitor.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature} className="border-b border-border/50">
                <td className="py-2">{row.feature}</td>
                <td className="py-2">{String(row.forgekit)}</td>
                <td className="py-2">{String(row.competitor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section className="mt-8">
        <h2>{competitor.name} strengths</h2>
        <ul>{competitor.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>

      <section className="mt-8">
        <h2>{competitor.name} weaknesses</h2>
        <ul>{competitor.weaknesses.map((w) => <li key={w}>{w}</li>)}</ul>
      </section>

      <section className="mt-8">
        <h2>When to choose each</h2>
        <p><strong>Choose {competitor.name} if:</strong> {competitor.strengths[0]?.toLowerCase()}.</p>
        <p className="mt-2"><strong>Choose ForgeKit if:</strong> you want managed utility APIs with MCP support.</p>
      </section>

      <section className="mt-8">
        <h2>Pricing at scale</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Volume</th>
              <th className="py-2 text-left">ForgeKit</th>
              <th className="py-2 text-left">{competitor.name}</th>
            </tr>
          </thead>
          <tbody>
            {pricing.map((p) => (
              <tr key={p.volume} className="border-b border-border/50">
                <td className="py-2">{p.volume}</td>
                <td className="py-2">{p.forgekit}</td>
                <td className="py-2">{p.competitor}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section className="mt-8">
        <h2>Migration guide</h2>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{migration.before}</pre>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{migration.after}</pre>
      </section>

      {competitor.faqs && competitor.faqs.length > 0 && (
        <section className="mt-8">
          <h2>FAQ</h2>
          {competitor.faqs.map((faq) => (
            <div key={faq.question} className="mt-4">
              <h3 className="text-base font-semibold">{faq.question}</h3>
              <p className="mt-1 text-muted">{faq.answer}</p>
            </div>
          ))}
        </section>
      )}

      <section className="mt-8">
        <ComparisonCta competitor={competitor.name} placement="below_table" />
        <p><Link href="/signup" className="text-accent hover:underline">Sign up free</Link>. 250 credits included.</p>
        <p className="mt-2">
          <Link href={`/alternatives/${slug}`} className="text-accent hover:underline">
            View {competitor.name} alternative guide
          </Link>
        </p>
      </section>
    </PageShell>
  );
}
