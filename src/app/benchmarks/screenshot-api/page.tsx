import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { FreshnessBadge } from "@/components/seo/FreshnessBadge";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import {
  webPage,
  jsonLdScript,
  benchmarkDatasetSchema,
  benchmarkDatasetDescription,
} from "@/lib/seo/schema";
import { getForgekitBenchmarkSnapshot } from "@/lib/pseo/templates";

export async function generateMetadata(): Promise<Metadata> {
  return buildPseoMetadata({
    title: "Screenshot API Latency Benchmark",
    description:
      "ForgeKit CI-measured screenshot API P50/P95 latency on a frozen 10-URL public corpus. Open-source harness, weekly promote, no synthetic jitter.",
    path: "/benchmarks/screenshot-api",
  });
}

const COMPARISON_LINKS = [
  { slug: "puppeteer", name: "Puppeteer" },
  { slug: "screenshotone", name: "ScreenshotOne" },
  { slug: "urlbox", name: "Urlbox" },
] as const;

export default function ScreenshotApiBenchmarkHubPage() {
  const snap = getForgekitBenchmarkSnapshot();
  const measured =
    snap.status === "measured" && snap.p50Ms != null && snap.measuredAt;

  const schema: Record<string, unknown>[] = [
    webPage({
      name: "ForgeKit Screenshot API Latency Benchmark",
      description:
        "CI-measured P50 latency on a frozen public URL corpus — never synthetic jitter.",
      path: "/benchmarks/screenshot-api",
    }),
  ];

  if (measured) {
    const distributions = [
      {
        propertyID: "forgekit_p50",
        name: "ForgeKit P50",
        value: snap.p50Ms!,
        unitText: "ms",
      },
      ...(snap.p95Ms != null
        ? [
            {
              propertyID: "forgekit_p95",
              name: "ForgeKit P95",
              value: snap.p95Ms,
              unitText: "ms",
            },
          ]
        : []),
    ];
    schema.push(
      benchmarkDatasetSchema({
        name: "ForgeKit Screenshot API Latency Benchmark",
        description: benchmarkDatasetDescription(snap.corpusVersion ?? "v1"),
        path: "/benchmarks/screenshot-api",
        dateModified: snap.measuredAt!,
        corpusVersion: snap.corpusVersion ?? "v1",
        variables: [
          {
            name: "p50_response_ms",
            description: "Median end-to-end latency",
            unitText: "millisecond",
          },
          {
            name: "p95_response_ms",
            description: "95th percentile latency",
            unitText: "millisecond",
          },
        ],
        distributions,
      }),
    );
  }

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Benchmarks", path: "/benchmarks/screenshot-api" },
        { name: "Screenshot API", path: "/benchmarks/screenshot-api" },
      ]}
      title="Screenshot API latency benchmark"
      tldr="ForgeKit publishes CI-measured P50 latency on a frozen 10-URL public corpus. ScreenshotOne is included when CI has credentials; other vendors stay pending — never synthetic jitter."
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <div className="flex flex-wrap items-center gap-3">
          <h2>Latest ForgeKit results</h2>
          {snap.measuredAt ? (
            <FreshnessBadge date={snap.measuredAt} label="Last verified" />
          ) : (
            <span className="font-mono text-xs text-muted">Benchmark pending</span>
          )}
        </div>

        {measured ? (
          <>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 font-mono text-sm">
              <div>
                <dt className="text-muted">P50 response time</dt>
                <dd className="mt-1 text-base">{snap.p50Ms}ms</dd>
              </div>
              {snap.p95Ms != null && (
                <div>
                  <dt className="text-muted">P95 response time</dt>
                  <dd className="mt-1 text-base">{snap.p95Ms}ms</dd>
                </div>
              )}
              {snap.successRate != null && (
                <div>
                  <dt className="text-muted">Success rate</dt>
                  <dd className="mt-1 text-base">
                    {Math.round(snap.successRate * 100)}%
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-muted">Sample</dt>
                <dd className="mt-1 text-base">
                  N={snap.sampleRuns ?? "—"} runs · {snap.sampleUrls ?? "—"} URLs ·
                  corpus {snap.corpusVersion ?? "v1"}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-muted">
              ScreenshotOne appears on comparison pages after CI promote when credentials are
              configured. Other vendors stay pending until adapters ship.
            </p>
          </>
        ) : (
          <p className="mt-4 italic text-muted">
            Pending measurement — ForgeKit latency awaits the next CI promote.
          </p>
        )}
      </section>

      <section className="mt-8">
        <h2>How to reproduce</h2>
        <p className="mt-2">
          Latency is captured with our open-source{" "}
          <Link
            href="https://github.com/forgekit/ai-playground/tree/main/packages/screenshot-benchmark"
            className="text-accent hover:underline"
          >
            screenshot-benchmark
          </Link>{" "}
          harness (MIT). Full protocol:{" "}
          <Link href="/benchmarks/methodology" className="text-accent hover:underline">
            methodology
          </Link>
          .
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-background p-4 font-mono text-xs">
{`FORGEKIT_API_KEY=fk_live_... npm run bench --prefix packages/screenshot-benchmark -- \\
  --url https://example.com --runs 3`}
        </pre>
      </section>

      <section className="mt-8">
        <h2>Explore comparisons</h2>
        <ul className="mt-2">
          {COMPARISON_LINKS.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/comparisons/${c.slug}-vs-forgekit`}
                className="text-accent hover:underline"
              >
                {c.name} vs ForgeKit
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          <Link href="/comparisons" className="text-accent hover:underline">
            All API comparisons
          </Link>
        </p>
      </section>

      <section className="mt-8">
        <p>
          <Link href="/tools/screenshot" className="text-accent hover:underline">
            Try ForgeKit screenshot API
          </Link>
        </p>
      </section>

      <section className="mt-8">
        <h2>Related</h2>
        <p>
          <Link href="/benchmarks/methodology" className="text-accent hover:underline">
            Methodology
          </Link>
          {" · "}
          <Link href="/docs" className="text-accent hover:underline">
            API docs
          </Link>
          {" · "}
          <Link href="/tools/screenshot" className="text-accent hover:underline">
            Screenshot tool
          </Link>
        </p>
      </section>
    </PageShell>
  );
}
