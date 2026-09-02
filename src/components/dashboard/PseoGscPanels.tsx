"use client";

import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import { pctDisplay } from "@/components/dashboard/PilotGateBadge";
import type { GscInspectionSummary } from "@/lib/pseo/gsc-persistence";
import type { GscSitemapEntry } from "@/lib/gsc/sitemaps";

function pctScale(value: number | null): number | null {
  if (value === null) return null;
  return Math.round(value * 1_000_000) / 100;
}

export function PseoSitemapsTable({
  sitemaps,
  loaded = true,
}: {
  sitemaps: GscSitemapEntry[];
  loaded?: boolean;
}) {
  return (
    <div className="relative min-h-[80px] overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="ui-label py-2 text-left">Sitemap</th>
            <th className="ui-label py-2 text-left">Submitted</th>
            <th className="ui-label py-2 text-left">Downloaded</th>
            <th className="ui-label py-2 text-right">URLs</th>
            <th className="ui-label py-2 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {sitemaps.map((s) => (
            <tr key={s.path} className="border-b border-border/50">
              <td className="max-w-xs truncate py-2 font-mono text-xs">{s.path}</td>
              <td className="py-2 text-xs text-muted">
                {s.lastSubmitted ? new Date(s.lastSubmitted).toLocaleDateString() : "-"}
              </td>
              <td className="py-2 text-xs text-muted">
                {s.lastDownloaded ? new Date(s.lastDownloaded).toLocaleDateString() : "-"}
              </td>
              <td className="py-2 text-right font-mono tabular-nums">
                <AnimatedNumber value={s.submittedUrls} />
              </td>
              <td className="py-2 text-xs">
                {s.isPending ? (
                  <span className="text-yellow-400">Pending</span>
                ) : s.errors > 0 ? (
                  <span className="text-red-400">{s.errors} errors</span>
                ) : s.warnings > 0 ? (
                  <span className="text-yellow-400">{s.warnings} warnings</span>
                ) : (
                  <span className="text-green-500">OK</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {loaded && sitemaps.length === 0 && (
        <p className="pointer-events-none absolute inset-0 flex items-center text-sm text-muted">
          No sitemaps registered in GSC yet.
        </p>
      )}
    </div>
  );
}

export function PseoZeroImpressionTable({
  pages,
  totalCount,
}: {
  pages: Array<{ path: string; template: string }>;
  totalCount: number;
}) {
  return (
    <div className="overflow-x-auto">
      <p className="mb-3 text-xs text-muted">
        Published pages with no GSC impressions in the last 28 days (showing first{" "}
        {pages.length} of <AnimatedNumber value={totalCount} />)
      </p>
      {pages.length > 0 ? (
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border">
                <th className="ui-label py-2 text-left">Path</th>
                <th className="ui-label py-2 text-left">Template</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.path} className="border-b border-border/50">
                  <td className="max-w-md truncate py-2 font-mono text-xs" title={p.path}>
                    <a
                      href={p.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-accent"
                    >
                      {p.path}
                    </a>
                  </td>
                  <td className="py-2 text-xs text-muted">{p.template}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted">All published pages have impressions.</p>
      )}
    </div>
  );
}

export function PseoInspectionPanel({
  inspection,
  impressionIndexRate,
  loaded = true,
}: {
  inspection: GscInspectionSummary;
  impressionIndexRate: number | null;
  loaded?: boolean;
}) {
  const hasData = inspection.inspectedCount > 0;
  const totalCoverage = inspection.coverageStates.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="relative min-h-[120px] space-y-4">
      <div className="grid gap-4 sm:grid-cols-5">
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">True index (PASS)</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums">
            <AnimatedNumber
              value={pctScale(inspection.trueIndexRate)}
              format={(n) => `${(n / 100).toFixed(1)}%`}
            />
          </p>
          <p className="text-xs text-muted">
            <AnimatedNumber value={inspection.passCount} /> PASS /{" "}
            <AnimatedNumber value={inspection.inspectedCount} /> inspected
          </p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">Impression index</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums">
            <AnimatedNumber
              value={pctScale(impressionIndexRate)}
              format={(n) => `${(n / 100).toFixed(1)}%`}
            />
          </p>
          <p className="text-xs text-muted">Pages w/ ≥1 impression</p>
        </div>
        <PseoMetricCard
          label="Stale crawl (>30d)"
          value={inspection.staleCrawlCount}
          valueClassName="mt-1 text-lg font-bold"
        />
        <PseoMetricCard
          label="Fetch errors"
          value={inspection.fetchErrorCount}
          valueClassName="mt-1 text-lg font-bold"
        />
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">Crawled-not-indexed</p>
          <p
            className={`mt-1 text-lg font-bold font-mono tabular-nums ${
              inspection.crawledNotIndexedRate !== null &&
              inspection.crawledNotIndexedRate > 0.05
                ? "text-red-400"
                : ""
            }`}
          >
            <AnimatedNumber
              value={pctScale(inspection.crawledNotIndexedRate)}
              format={(n) => `${(n / 100).toFixed(1)}%`}
            />
          </p>
          <p className="text-xs text-muted">
            <AnimatedNumber value={inspection.crawledNotIndexedCount} /> /{" "}
            <AnimatedNumber value={inspection.inspectedCount} /> inspected
          </p>
        </div>
      </div>

      {loaded && !hasData && (
        <p className="text-sm text-muted">
          No URL Inspection data yet. The daily cron will inspect priority pages and rotate through the corpus.
        </p>
      )}

      {inspection.lastRun && (
        <p className="text-xs text-muted">
          Last inspection run: {new Date(inspection.lastRun).toLocaleString()} ·{" "}
          <AnimatedNumber value={inspection.inspectedCount} /> URLs in DB
        </p>
      )}

      {inspection.coverageStates.length > 0 && (
        <div>
          <p className="text-sm font-medium">Coverage states</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="ui-label py-2 text-left">State</th>
                  <th className="ui-label py-2 text-right">Count</th>
                  <th className="ui-label py-2 text-right">% inspected</th>
                </tr>
              </thead>
              <tbody>
                {inspection.coverageStates.slice(0, 8).map((c) => (
                  <tr key={c.state} className="border-b border-border/50">
                    <td className="py-2 text-muted">{c.state}</td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      <AnimatedNumber value={c.count} />
                    </td>
                    <td className="py-2 text-right font-mono text-xs tabular-nums">
                      {totalCoverage > 0
                        ? pctDisplay(c.count / totalCoverage, 1)
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {inspection.canonicalMismatches.length > 0 && (
        <details className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3">
          <summary className="cursor-pointer text-sm font-medium text-yellow-400">
            {inspection.canonicalMismatches.length} canonical mismatch
            {inspection.canonicalMismatches.length === 1 ? "" : "es"}
          </summary>
          <ul className="mt-3 space-y-2 text-xs font-mono">
            {inspection.canonicalMismatches.map((m) => (
              <li key={m.url} className="rounded border border-yellow-500/20 p-2">
                <p className="truncate">{m.url}</p>
                <p className="mt-1 text-muted">Google: {m.google}</p>
                <p className="text-muted">User: {m.user}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
