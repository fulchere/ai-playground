import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";

export async function generateMetadata(): Promise<Metadata> {
  return buildPseoMetadata({
    title: "Screenshot API Benchmark Methodology",
    description:
      "How ForgeKit measures screenshot API latency: frozen URL corpus, open-source harness, weekly CI, and auto-promote with no synthetic jitter.",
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
        { name: "Benchmarks", path: "/benchmarks/screenshot-api" },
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
          <code className="font-mono text-sm">data/benchmark/urls-v1.json</code> —{" "}
          <strong>10</strong> rights-cleared public URLs mixing static, docs, marketing, and SPA
          pages. The v1 corpus is frozen at this size; further URL changes require{" "}
          <code className="font-mono text-sm">urls-v2.json</code>. We do not scrape arbitrary
          customer sites for published benchmarks.
        </p>
      </section>

      <section className="mt-8">
        <h2>Harness</h2>
        <p>
          Latency is captured with our open-source{" "}
          <Link
            href="https://github.com/forgekit/ai-playground/tree/main/packages/screenshot-benchmark"
            className="text-accent hover:underline"
          >
            screenshot-benchmark
          </Link>{" "}
          package (MIT). The harness records job creation TTFB and time-to-completed image URL via
          async poll — the same path production API clients use.
        </p>
      </section>

      <section className="mt-8">
        <h2>Promote cadence</h2>
        <ol>
          <li>
            Weekly GitHub Actions run the matrix against the frozen corpus and commit run artifacts
            under <code className="font-mono text-sm">data/benchmark/runs/</code>.
          </li>
          <li>
            The same workflow auto-promotes ForgeKit aggregates into{" "}
            <code className="font-mono text-sm">data/benchmark/forgekit-latest.json</code> when the
            regression gate passes (or skips for insufficient history).
          </li>
          <li>
            Comparison pages and the{" "}
            <Link href="/benchmarks/screenshot-api" className="text-accent hover:underline">
              benchmark hub
            </Link>{" "}
            display ForgeKit P50 from the last promoted snapshot. Competitor latency stays pending
            until provider adapters ship.
          </li>
        </ol>
      </section>

      <section className="mt-8">
        <h2>Honesty policy</h2>
        <p>
          We removed all synthetic jitter from benchmark refresh scripts. ForgeKit latency is
          CI-measured; competitor columns show <strong>Pending measurement</strong> until live
          adapters exist. Boolean feature rows (PDF, MCP, free tier) remain catalog-sourced and
          unchanged.
        </p>
      </section>

      <section className="mt-8">
        <h2>Related</h2>
        <p>
          <Link href="/benchmarks/screenshot-api" className="text-accent hover:underline">
            Benchmark hub
          </Link>
          {" · "}
          <Link href="/comparisons" className="text-accent hover:underline">
            API comparisons
          </Link>
          {" · "}
          <Link href="/docs" className="text-accent hover:underline">
            API docs
          </Link>
        </p>
      </section>
    </PageShell>
  );
}
