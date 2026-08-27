import type { GscInspectionSummary } from "@/lib/pseo/gsc-persistence";
import type { GscSitemapEntry } from "@/lib/gsc/sitemaps";
import type { CruxOriginSummary } from "@/lib/gsc/crux";
import type { GscCannibalizationRow, GscDimensionRow, GscQueryRow } from "@/lib/gsc/search-analytics";
import type { PseoPathEngagement } from "@/lib/pseo/gsc-dashboard";

function pct(value: number | null, digits = 1): string {
  if (value === null) return "-";
  return `${(value * 100).toFixed(digits)}%`;
}

export function PseoSitemapsTable({ sitemaps }: { sitemaps: GscSitemapEntry[] }) {
  if (!sitemaps.length) {
    return <p className="text-sm text-muted">No sitemaps registered in GSC yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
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
              <td className="py-2">{s.submittedUrls.toLocaleString()}</td>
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
    </div>
  );
}

export function PseoInspectionPanel({
  inspection,
  impressionIndexRate,
}: {
  inspection: GscInspectionSummary;
  impressionIndexRate: number | null;
}) {
  if (!inspection.inspectedCount) {
    return (
      <p className="text-sm text-muted">
        No URL Inspection data yet. The daily cron will inspect priority pages and rotate through the corpus.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">True index (PASS)</p>
          <p className="mt-1 text-lg font-bold font-mono">
            {pct(inspection.trueIndexRate, 1)}
          </p>
          <p className="text-xs text-muted">{inspection.passCount} / inspected</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">Impression index</p>
          <p className="mt-1 text-lg font-bold font-mono">{pct(impressionIndexRate, 1)}</p>
          <p className="text-xs text-muted">Pages w/ ≥1 impression</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">Stale crawl (&gt;30d)</p>
          <p className="mt-1 text-lg font-bold">{inspection.staleCrawlCount}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs text-muted">Fetch errors</p>
          <p className="mt-1 text-lg font-bold">{inspection.fetchErrorCount}</p>
        </div>
      </div>

      {inspection.lastRun && (
        <p className="text-xs text-muted">
          Last inspection run: {new Date(inspection.lastRun).toLocaleString()} ·{" "}
          {inspection.inspectedCount} URLs in DB
        </p>
      )}

      {inspection.coverageStates.length > 0 && (
        <div>
          <p className="text-sm font-medium">Coverage states</p>
          <ul className="mt-2 space-y-1 text-sm">
            {inspection.coverageStates.slice(0, 8).map((c) => (
              <li key={c.state} className="flex justify-between gap-4">
                <span className="text-muted">{c.state}</span>
                <span className="font-mono">{c.count}</span>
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
                  <td className="py-2">{q.clicks}</td>
                  <td className="py-2">{q.impressions}</td>
                  <td className="py-2 font-mono text-xs">{pct(q.ctr, 2)}</td>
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
                      {p.page} — {p.impressions} impr.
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
                    {d.clicks} clk · {d.impressions} impr.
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
                    {d.clicks} clk · {d.impressions} impr.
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
            {imageSearch.clicks} clicks · {imageSearch.impressions} impressions ·{" "}
            {imageSearch.pagesInSearch} pages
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
                  {a.clicks} clk · {a.impressions} impr.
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
          <ul className="mt-2 max-h-32 overflow-y-auto space-y-1 text-xs font-mono">
            {hourlyFresh.slice(-12).map((h) => (
              <li key={h.hour} className="flex justify-between">
                <span>{h.hour}</span>
                <span>
                  {h.clicks} clk · {h.impressions} impr.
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
          <p className="mt-2 text-sm text-muted">No CrUX data for origin yet (needs Chrome traffic).</p>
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
                  <p className="mt-1 font-mono text-sm">{m.display}</p>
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
                  <td className="py-2">{p.pageviews}</td>
                  <td className="py-2">{p.uniqueVisitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
