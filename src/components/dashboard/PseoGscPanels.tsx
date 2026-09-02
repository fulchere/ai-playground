"use client";

import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import { pctDisplay } from "@/components/dashboard/PilotGateBadge";
import type { GscInspectionSummary } from "@/lib/pseo/gsc-persistence";
import type { GscSitemapEntry } from "@/lib/gsc/sitemaps";
import type { CruxOriginSummary } from "@/lib/gsc/crux";
import type {
  GscCannibalizationRow,
  GscDimensionRow,
  GscQueryRow,
} from "@/lib/gsc/search-analytics";
import type { PseoPathEngagement } from "@/lib/pseo/gsc-dashboard";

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
            <th className="py-2 text-left">Sitemap</th>
            <th className="py-2 text-left">Submitted</th>
            <th className="py-2 text-left">Downloaded</th>
            <th className="py-2 text-left">URLs</th>
            <th className="py-2 text-left">Status</th>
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
              <td className="py-2">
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

  return (
    <div className="relative min-h-[120px] space-y-4">
      <div className="grid gap-4 sm:grid-cols-5">
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">True index (PASS)</p>
          <p className="mt-1 text-lg font-bold font-mono">
            <AnimatedNumber
              value={pctScale(inspection.trueIndexRate)}
              format={(n) => `${(n / 100).toFixed(1)}%`}
            />
          </p>
          <p className="text-xs text-muted">
            <AnimatedNumber value={inspection.passCount} /> PASS /{" "}
            <AnimatedNumber value={inspection.inspectedCount} /> inspected
            {inspection.inspectedIndexRate !== null && (
              <>
                {" "}
                (
                <AnimatedNumber
                  value={pctScale(inspection.inspectedIndexRate)}
                  format={(n) => `${(n / 100).toFixed(1)}%`}
                />{" "}
                of inspected)
              </>
            )}
          </p>
          <p className="text-xs text-muted">
            Corpus rate:{" "}
            <AnimatedNumber
              value={pctScale(inspection.trueIndexRate)}
              format={(n) => `${(n / 100).toFixed(1)}%`}
            />{" "}
            PASS / published
          </p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">Impression index</p>
          <p className="mt-1 text-lg font-bold font-mono">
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
            className={`mt-1 text-lg font-bold font-mono ${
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
          <ul className="mt-2 space-y-1 text-sm">
            {inspection.coverageStates.slice(0, 8).map((c) => (
              <li key={c.state} className="flex justify-between gap-4">
                <span className="text-muted">{c.state}</span>
                <span className="font-mono">
                  <AnimatedNumber value={c.count} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {inspection.canonicalMismatches.length > 0 && (
        <div>
          <p className="text-sm font-medium text-yellow-400">Canonical mismatches</p>
          <ul className="mt-2 space-y-2 text-xs font-mono">
            {inspection.canonicalMismatches.map((m) => (
              <li key={m.url} className="rounded border border-yellow-500/20 p-2">
                <p className="truncate">{m.url}</p>
                <p className="mt-1 text-muted">Google: {m.google}</p>
                <p className="text-muted">User: {m.user}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function PseoTrafficExtras({
  topQueries,
  cannibalization,
  deviceBreakdown,
  countryBreakdown,
  imageSearch,
  searchAppearances,
  hourlyFresh,
  crux,
  pathEngagement,
}: {
  topQueries: GscQueryRow[];
  cannibalization: GscCannibalizationRow[];
  deviceBreakdown: GscDimensionRow[];
  countryBreakdown: GscDimensionRow[];
  imageSearch: { clicks: number; impressions: number; pagesInSearch: number };
  searchAppearances: GscDimensionRow[];
  hourlyFresh: Array<{ hour: string; clicks: number; impressions: number }>;
  crux: CruxOriginSummary;
  pathEngagement: PseoPathEngagement[];
}) {
  const cruxPlaceholders = ["LCP", "INP", "CLS", "TTFB"];

  return (
    <div className="space-y-8">
      {topQueries.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Top queries (28d)</h3>
          <table className="mt-3 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 text-left">Query</th>
                <th className="py-2 text-left">Clicks</th>
                <th className="py-2 text-left">Impr.</th>
                <th className="py-2 text-left">CTR</th>
                <th className="py-2 text-left">Pos</th>
              </tr>
            </thead>
            <tbody>
              {topQueries.map((q) => (
                <tr key={q.query} className="border-b border-border/50">
                  <td className="max-w-xs truncate py-2">{q.query}</td>
                  <td className="py-2">
                    <AnimatedNumber value={q.clicks} />
                  </td>
                  <td className="py-2">
                    <AnimatedNumber value={q.impressions} />
                  </td>
                  <td className="py-2 font-mono text-xs">{pctDisplay(q.ctr, 2)}</td>
                  <td className="py-2 font-mono text-xs">{q.position.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {cannibalization.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Cannibalization (≥2 pages per query)</h3>
          <ul className="mt-3 space-y-3 text-sm">
            {cannibalization.map((c) => (
              <li key={c.query} className="rounded border border-border p-3">
                <p className="font-medium">{c.query}</p>
                <ul className="mt-2 space-y-1 text-xs text-muted">
                  {c.pages.map((p) => (
                    <li key={p.page} className="truncate font-mono">
                      {p.page} - {p.impressions} impr.
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {deviceBreakdown.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold">Device split</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {deviceBreakdown.map((d) => (
                <li key={d.key} className="flex justify-between">
                  <span>{d.key}</span>
                  <span className="font-mono text-xs">
                    <AnimatedNumber value={d.clicks} /> clk ·{" "}
                    <AnimatedNumber value={d.impressions} /> impr.
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {countryBreakdown.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold">Top countries</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {countryBreakdown.map((d) => (
                <li key={d.key} className="flex justify-between">
                  <span>{d.key}</span>
                  <span className="font-mono text-xs">
                    <AnimatedNumber value={d.clicks} /> clk ·{" "}
                    <AnimatedNumber value={d.impressions} /> impr.
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {(imageSearch.impressions > 0 || imageSearch.clicks > 0) && (
        <section>
          <h3 className="text-sm font-semibold">Image search</h3>
          <p className="mt-2 text-sm text-muted">
            <AnimatedNumber value={imageSearch.clicks} /> clicks ·{" "}
            <AnimatedNumber value={imageSearch.impressions} /> impressions ·{" "}
            <AnimatedNumber value={imageSearch.pagesInSearch} /> pages
          </p>
        </section>
      )}

      {searchAppearances.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Search appearances</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {searchAppearances.map((a) => (
              <li key={a.key} className="flex justify-between gap-4">
                <span className="font-mono text-xs">{a.key}</span>
                <span className="text-muted">
                  <AnimatedNumber value={a.clicks} /> clk ·{" "}
                  <AnimatedNumber value={a.impressions} /> impr.
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hourlyFresh.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Recent hourly activity</h3>
          <p className="mt-1 text-xs text-muted">Last ~48h via GSC hourly API</p>
          <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs font-mono">
            {hourlyFresh.slice(-12).map((h) => (
              <li key={h.hour} className="flex justify-between">
                <span>{h.hour}</span>
                <span>
                  <AnimatedNumber value={h.clicks} /> clk ·{" "}
                  <AnimatedNumber value={h.impressions} /> impr.
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3 className="text-sm font-semibold">Origin Core Web Vitals (CrUX)</h3>
        {crux.status === "no-key" && (
          <p className="mt-2 text-sm text-muted">
            Set <code className="font-mono">CRUX_API_KEY</code> for field CWV data.
          </p>
        )}
        {crux.status === "no-data" && (
          <p className="mt-2 text-sm text-muted">
            No CrUX data for origin yet (needs Chrome traffic).
          </p>
        )}
        {crux.status === "error" && (
          <p className="mt-2 text-sm text-red-400">{crux.error}</p>
        )}
        {crux.status === "ok" && (
          <>
            {crux.collectionPeriod && (
              <p className="mt-1 text-xs text-muted">{crux.collectionPeriod}</p>
            )}
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              {crux.metrics.map((m) => (
                <div key={m.key} className="rounded border border-border p-3">
                  <p className="text-xs text-muted">{m.label}</p>
                  <AnimatedText value={m.display} className="mt-1 block font-mono text-sm" />
                  <p
                    className={`mt-1 text-xs ${
                      m.rating === "good"
                        ? "text-green-500"
                        : m.rating === "needs-improvement"
                          ? "text-yellow-400"
                          : "text-red-400"
                    }`}
                  >
                    {m.rating}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
        {crux.status !== "ok" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            {cruxPlaceholders.map((label) => (
              <div key={label} className="rounded border border-border p-3">
                <p className="text-xs text-muted">{label}</p>
                <AnimatedText value="-" className="mt-1 block font-mono text-sm" />
              </div>
            ))}
          </div>
        )}
      </section>

      {pathEngagement.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">pSEO path engagement (28d visits)</h3>
          <table className="mt-3 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 text-left">Prefix</th>
                <th className="py-2 text-left">Pageviews</th>
                <th className="py-2 text-left">Visitors</th>
              </tr>
            </thead>
            <tbody>
              {pathEngagement.map((p) => (
                <tr key={p.pathPrefix} className="border-b border-border/50">
                  <td className="py-2 font-mono text-xs">{p.pathPrefix}</td>
                  <td className="py-2">
                    <AnimatedNumber value={p.pageviews} />
                  </td>
                  <td className="py-2">
                    <AnimatedNumber value={p.uniqueVisitors} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
