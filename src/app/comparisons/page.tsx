import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getCompetitors } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "API Comparisons: Screenshot, PDF & Browser Tools",
  description: "Compare Puppeteer, Playwright, Browserless, ScreenshotOne, and more against ForgeKit. Updated benchmarks and pricing.",
  path: "/comparisons",
});

export default function ComparisonsHubPage() {
  const competitors = getCompetitors();
  const schema = webPage({
    name: "ForgeKit API Comparisons",
    description: "Head-to-head comparisons of developer utility APIs.",
    path: "/comparisons",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Comparisons", path: "/comparisons" }]}
      title="API Comparisons"
      tldr="Honest, benchmark-backed comparisons of screenshot, PDF, and browser automation tools vs ForgeKit."
      schemaScript={jsonLdScript(schema)}
      demo={<LiveApiDemo endpoint="/api/v1/screenshot" title="Test ForgeKit side-by-side" />}
    >
      <section>
        <h2>Why comparison pages matter</h2>
        <p>
          Developers evaluate tools before committing. Comparison pages with real benchmarks, fair weakness
          sections, and migration guides convert better than generic landing pages. Each ForgeKit comparison
          includes response time data, pricing at three volume tiers, feature matrices, and code migration examples.
        </p>
      </section>

      <section className="mt-8">
        <h2>All comparisons</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {competitors.map((c) => (
            <Link
              prefetch={false}
              key={c.slug}
              href={`/comparisons/${c.slug}-vs-forgekit`}
              className="rounded-lg border border-border p-4 hover:border-accent"
            >
              <h3 className="font-semibold">{c.name} vs ForgeKit</h3>
              <p className="mt-1 text-sm text-muted">{c.category}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2>Three-way comparisons</h2>
        <ul>
          <li><Link href="/comparisons/puppeteer-vs-playwright-vs-forgekit" className="text-accent hover:underline">Puppeteer vs Playwright vs ForgeKit</Link></li>
          <li><Link href="/comparisons/screenshotone-vs-urlbox-vs-forgekit" className="text-accent hover:underline">ScreenshotOne vs Urlbox vs ForgeKit</Link></li>
        </ul>
      </section>
    </PageShell>
  );
}
