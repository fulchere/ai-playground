"use client";

import { GrowthApiCatalogTable } from "@/components/dashboard/GrowthApiCatalogTable";
import { GrowthApiTimeSeries } from "@/components/dashboard/GrowthApiTimeSeries";
import { GrowthCommerceOverview } from "@/components/dashboard/GrowthCommerceOverview";
import { GrowthRenderJobs } from "@/components/dashboard/GrowthRenderJobs";
import { GrowthX402Panel } from "@/components/dashboard/GrowthX402Panel";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import {
  EMPTY_RENDER_JOB_FAILURES,
  EMPTY_RENDER_JOBS,
  EMPTY_VISIT_SUMMARY,
  EMPTY_X402_DISCOVERY,
  EMPTY_X402_SUMMARY,
  PLACEHOLDER_CATALOG_ROWS,
} from "@/lib/dashboard/growth-placeholders";

const RANGE_OPTIONS = [
  { days: 1, label: "Today" },
  { days: 30, label: "30 days" },
  { days: 0, label: "All time" },
] as const;

export function GrowthUserChartsShell({ pending = true }: { pending?: boolean }) {
  return (
    <div className="mt-12 space-y-8" aria-busy={pending}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Range:</span>
        {RANGE_OPTIONS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            disabled={pending}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
              opt.days === 30
                ? "btn-primary"
                : "border border-border bg-card text-muted"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <GrowthCommerceOverview
        catalogMetrics={PLACEHOLDER_CATALOG_ROWS}
        x402Summary={EMPTY_X402_SUMMARY}
        lifetimeByOperation={{}}
        pending={pending}
      />
      <GrowthApiCatalogTable rows={PLACEHOLDER_CATALOG_ROWS} pending={pending} />
      <GrowthX402Panel
        product={EMPTY_X402_SUMMARY}
        byOperation={[]}
        overTime={[]}
        overTimeDiscovery={[]}
        recent={[]}
        recentFailures={[]}
        discovery={EMPTY_X402_DISCOVERY}
        operationLabels={{}}
        pending={pending}
        loaded={false}
      />
      <GrowthApiTimeSeries
        callsOverTime={[]}
        operations={[]}
        operationLabels={{}}
        loaded={false}
      />
      <GrowthRenderJobs
        renderJobs={EMPTY_RENDER_JOBS}
        failures={EMPTY_RENDER_JOB_FAILURES}
        pending={pending}
        loaded={false}
      />

      <section>
        <h2 className="font-semibold tracking-tight">Site visits</h2>
        <p className="mt-1 text-sm text-muted">
          Anonymous page views vs signups for the selected UTC window.
          Dashboard and API traffic are excluded.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ["Unique visitors", EMPTY_VISIT_SUMMARY.uniqueVisitors],
              ["Pageviews", EMPTY_VISIT_SUMMARY.pageviews],
              ["Did not sign up", EMPTY_VISIT_SUMMARY.unconvertedVisitors],
              ["Visit → signup", EMPTY_VISIT_SUMMARY.conversionPct],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="border border-border bg-card p-4">
              <dt className="ui-label">{label}</dt>
              <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                <AnimatedNumber
                  value={value}
                  format={
                    label === "Visit → signup"
                      ? (n) => `${n.toLocaleString()}%`
                      : undefined
                  }
                  pending={pending}
                />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0 border border-border bg-card p-4">
          <h2 className="font-semibold tracking-tight">Visits vs signups</h2>
          <p className="mt-1 text-sm text-muted">
            Daily unique visitors and new accounts (UTC).
          </p>
          <div className="mt-4 h-[280px] w-full min-w-0 animate-pulse rounded bg-border/30" />
        </section>
        <section className="min-w-0 border border-border bg-card p-4">
          <h2 className="font-semibold tracking-tight">Signups over time</h2>
          <p className="mt-1 text-sm text-muted">New accounts per day (UTC).</p>
          <div className="mt-4 h-[280px] w-full min-w-0 animate-pulse rounded bg-border/30" />
        </section>
      </div>

      <section className="min-w-0 border border-border bg-card p-4">
        <h2 className="font-semibold tracking-tight">Top operations</h2>
        <p className="mt-1 text-sm text-muted">
          API calls by operation in the selected window.
        </p>
        <div className="mt-4 h-[min(480px,70vh)] w-full min-w-0 animate-pulse rounded bg-border/30" />
      </section>
    </div>
  );
}
