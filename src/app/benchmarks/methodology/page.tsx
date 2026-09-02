import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";

export async function generateMetadata(): Promise<Metadata> {
  return buildPseoMetadata({
    title: "Screenshot API Benchmark Methodology",
    description:
      "How ForgeKit measures screenshot API latency: frozen URL corpus, open-source harness, weekly CI, and monthly promote with no synthetic jitter.",
    path: "/benchmarks/methodology",
  });
}

export default function BenchmarkMethodologyPage() {
  const schema = webPage({
    name: "ForgeKit Screenshot API Benchmark Methodology",
    description: "Reproducible latency measurement for comparison pages.",
    path: "/benchmarks/methodology",
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Benchmarks", path: "/benchmarks/methodology" },
        { name: "Methodology", path: "/benchmarks/methodology" },
      ]}
      title="Screenshot API benchmark methodology"
      tldr="ForgeKit comparison pages show CI-measured P50 latency on a frozen public URL corpus — never synthetic jitter."
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Corpus</h2>
        <p>
          Measurements run against a versioned URL list in{" "}
          <code className="font-mono text-sm">data/benchmark/urls-v1.json</code> — a mix of static,
          text-heavy, and SPA pages. The corpus is rights-cleared public URLs only; we do not scrape
          arbitrary customer sites for published benchmarks.
        </p>
      </section>

      <section className="mt-8">
        <h2>Harness</h2>
        <p>
          Latency is captured with our open-source{" "}
          <Link href="https://github.com/forgekit/ai-playground/tree/main/packages/screenshot-benchmark" className="text-accent hover:underline">
            screenshot-benchmark
          </Link>{" "}
          package (MIT). The harness records job creation TTFB and time-to-completed image URL via
          async poll — the same path production API clients use.
        </p>
      </section>

      <section className="mt-8">
        <h2>Promote cadence</h2>
        <ol>
          <li>Weekly GitHub Actions run the matrix against the frozen corpus (artifacts only).</li>
          <li>Monthly promote aggregates medians into <code className="font-mono text-sm">competitors.json</code> via human-reviewable PR.</li>
          <li>Comparison pages display P50 from the last promoted snapshot with a measured date.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2>Honesty policy</h2>
        <p>
          We removed all synthetic jitter from benchmark refresh scripts. Until the first CI promote
          ships, comparison tables show <strong>Pending measurement</strong> instead of fabricated
          milliseconds. Boolean feature rows (PDF, MCP, free tier) remain catalog-sourced and unchanged.
        </p>
      </section>

      <section className="mt-8">
        <h2>Related</h2>
        <p>
          <Link href="/comparisons" className="text-accent hover:underline">API comparisons</Link>
          {" · "}
          <Link href="/docs" className="text-accent hover:underline">API docs</Link>
        </p>
      </section>
    </PageShell>
  );
}
