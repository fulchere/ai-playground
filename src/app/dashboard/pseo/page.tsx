import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/require-admin-page";
import { PseoGscCharts } from "@/components/dashboard/PseoGscCharts";
import { PseoPublishQueuePanel } from "@/components/dashboard/PseoPublishQueuePanel";
import {
  PseoInspectionPanel,
  PseoSitemapsTable,
  PseoTrafficExtras,
} from "@/components/dashboard/PseoGscPanels";
import { getPseoDbStats, getJsonIndexableTotal } from "@/lib/pseo/db-stats";
import { getGscDashboardData } from "@/lib/pseo/gsc-stats";
import { getPublishQueueStats } from "@/lib/pseo/publish-queue";
import { decidePublishCadence } from "@/lib/pseo/pilot-gate";
import { buildPruneReport } from "@/lib/pseo/prune-candidates";

export const instant = false;

function pct(value: number | null, digits = 1): string {
  if (value === null) return "-";
  return `${(value * 100).toFixed(digits)}%`;
}

function indexCell(rate: number | null, pagesInSearch: number, published: number) {
  if (rate === null) return <span className="text-muted">-</span>;
  const ok = rate >= 0.7;
  return (
    <span className={ok ? "text-green-500" : "text-yellow-400"}>
      {pct(rate)} ({pagesInSearch}/{published})
    </span>
  );
}

function PilotGateBadge({
  label,
  current,
  target,
  passed,
}: {
  label: string;
  current: number | null;
  target: number;
  passed: boolean | null;
}) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold font-mono">{pct(current, 2)}</p>
      <p className="text-xs text-muted">Target ≥ {pct(target, 1)}</p>
      <p className="mt-2 text-xs">
        {passed === null ? (
          <span className="text-muted">Awaiting data</span>
        ) : passed ? (
          <span className="text-green-500">Passing</span>
        ) : (
          <span className="text-yellow-400">Below target</span>
        )}
      </p>
    </div>
  );
}

async function PseoDashboardContent() {
  const stats = await getPseoDbStats();
  const gsc = await getGscDashboardData(stats);
  const queueStats = await getPublishQueueStats();
  const pruneReport = await buildPruneReport(0);
  const cadence =
    gsc.configured
      ? decidePublishCadence(gsc.pilotGate.indexation.current, gsc.segments)
      : decidePublishCadence(null);

  const segments = Object.entries(stats.byTemplate)
    .filter(([t]) => t !== "hub")
    .map(([name, counts]) => ({
      name,
      submitted: counts.published + counts.noindex,
      published: counts.published,
      noindex: counts.noindex,
    }))
    .sort((a, b) => b.submitted - a.submitted);

  const gscByTemplate = gsc.configured
    ? new Map(gsc.segments.map((s) => [s.template, s]))
    : null;

  return (
    <>
      <p className="mt-1 text-xs text-muted">
        Data source: {stats.source === "database" ? "Supabase (live)" : "JSON fallback; run npm run pseo:seed"}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Total pages</p>
          <p className="text-2xl font-bold">{stats.totalPages}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Published</p>
          <p className="text-2xl font-bold text-green-500">{stats.published}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Noindex</p>
          <p className="text-2xl font-bold">{stats.noindex}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Page links</p>
          <p className="text-2xl font-bold">{stats.linkCount}</p>
        </div>
      </div>

      {stats.lastUpdated && (
        <p className="mt-4 text-sm text-muted">
          Last updated: {new Date(stats.lastUpdated).toLocaleString()}
        </p>
      )}

      <PseoPublishQueuePanel
        stats={queueStats}
        cadence={cadence}
        pruneCandidateCount={pruneReport.configured ? pruneReport.candidateCount : null}
      />

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Google Search Console</h2>
        {!gsc.configured ? (
          <div className="mt-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4 text-sm">
            <p className="font-medium text-yellow-400">GSC not connected</p>
            <p className="mt-2 text-muted">{gsc.setupHint}</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-muted">
              <li>Create a GCP service account and enable Search Console API</li>
              <li>Add the service account email as a user on the <code className="font-mono">useforgekit.dev</code> property in GSC</li>
              <li>Set <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_JSON</code> in Vercel (full JSON or path)</li>
            </ol>
          </div>
        ) : (
          <>
            <p className="mt-1 text-xs text-muted">
              {gsc.siteUrl} · {gsc.startDate} → {gsc.endDate} · synced{" "}
              {new Date(gsc.fetchedAt).toLocaleString()} · cached 1h
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <PilotGateBadge
                label="Indexation (pages w/ impressions)"
                current={gsc.pilotGate.indexation.current}
                target={gsc.pilotGate.indexation.target}
                passed={gsc.pilotGate.indexation.passed}
              />
              <PilotGateBadge
                label="CTR informational"
                current={gsc.pilotGate.ctrInformational.current}
                target={gsc.pilotGate.ctrInformational.target}
                passed={gsc.pilotGate.ctrInformational.passed}
              />
              <PilotGateBadge
                label="CTR commercial"
                current={gsc.pilotGate.ctrCommercial.current}
                target={gsc.pilotGate.ctrCommercial.target}
                passed={gsc.pilotGate.ctrCommercial.passed}
              />
            </div>
            <p className="mt-3 text-xs text-muted">
              Search totals: {gsc.totals.clicks.toLocaleString()} clicks ·{" "}
              {gsc.totals.impressions.toLocaleString()} impressions · CTR{" "}
              {pct(gsc.totals.ctr, 2)}
              {gsc.totals.avgPosition != null && (
                <> · avg position {gsc.totals.avgPosition.toFixed(1)}</>
              )}
            </p>

            <div className="mt-8">
              <PseoGscCharts
                dateSeries={gsc.dateSeries}
                positionBuckets={gsc.positionBuckets}
                snapshotHistory={gsc.snapshotHistory}
              />
            </div>

            <section className="mt-10">
              <h3 className="text-base font-semibold">URL Inspection</h3>
              <div className="mt-3">
                <PseoInspectionPanel
                  inspection={gsc.inspection}
                  impressionIndexRate={gsc.totals.indexRate}
                />
              </div>
            </section>

            <section className="mt-10">
              <h3 className="text-base font-semibold">Sitemaps</h3>
              <div className="mt-3">
                <PseoSitemapsTable sitemaps={gsc.sitemaps} />
              </div>
            </section>

            <section className="mt-10">
              <h3 className="text-base font-semibold">
                Zero-impression pages ({gsc.zeroImpressionCount.toLocaleString()})
              </h3>
              <p className="mt-1 text-xs text-muted">
                Published pages with no GSC impressions in the last 28 days (showing first 20)
              </p>
              {gsc.zeroImpressionPages.length > 0 ? (
                <ul className="mt-3 max-h-48 overflow-y-auto space-y-1 font-mono text-xs text-muted">
                  {gsc.zeroImpressionPages.map((p) => (
                    <li key={p.path}>
                      {p.path} <span className="text-border">·</span> {p.template}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">All published pages have impressions.</p>
              )}
            </section>

            <section className="mt-10">
              <h3 className="text-base font-semibold">Traffic & quality signals</h3>
              <div className="mt-4">
                <PseoTrafficExtras
                  topQueries={gsc.topQueries}
                  cannibalization={gsc.cannibalization}
                  deviceBreakdown={gsc.deviceBreakdown}
                  countryBreakdown={gsc.countryBreakdown}
                  imageSearch={gsc.imageSearch}
                  searchAppearances={gsc.searchAppearances}
                  hourlyFresh={gsc.hourlyFresh}
                  crux={gsc.crux}
                  pathEngagement={gsc.pathEngagement}
                />
              </div>
            </section>
          </>
        )}
      </section>

      <table className="mt-8 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 text-left">Segment</th>
            <th className="py-2 text-left">Published</th>
            <th className="py-2 text-left">Noindex</th>
            <th className="py-2 text-left">Index rate</th>
            <th className="py-2 text-left">Avg pos</th>
            <th className="py-2 text-left">GSC CTR</th>
            <th className="py-2 text-left">Target</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((s) => {
            const g = gscByTemplate?.get(s.name);
            return (
              <tr key={s.name} className="border-b border-border/50">
                <td className="py-2">{s.name}</td>
                <td className="py-2">{s.published}</td>
                <td className="py-2">{s.noindex}</td>
                <td className="py-2">
                  {g
                    ? indexCell(g.indexRate, g.pagesInSearch, g.published)
                    : <span className="text-muted">Connect GSC</span>}
                </td>
                <td className="py-2 font-mono text-xs">
                  {g?.avgPosition != null ? g.avgPosition.toFixed(1) : "-"}
                </td>
                <td className="py-2 font-mono text-xs">
                  {g?.ctr != null ? pct(g.ctr, 2) : "-"}
                </td>
                <td className="py-2">≥70%</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="mt-8 text-sm text-muted">
        Static build indexable URLs: ~{getJsonIndexableTotal()}. Competitors in DB: {stats.competitorCount}. Data points: {stats.dataPointCount}.
      </p>
      <p className="mt-2 text-xs text-muted">
        Impression index rate = published pages with ≥1 impression in GSC (28d). True index rate uses URL Inspection PASS verdict. New sites may show 0% until Google crawls.
      </p>
    </>
  );
}

function PseoDashboardFallback() {
  return (
    <p className="mt-4 text-sm text-muted">Loading live stats from Supabase…</p>
  );
}

export default async function PseoMonitoringDashboard() {
  await connection();
  await requireAdminPage("/dashboard/pseo");

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">pSEO ops</h1>
      <p className="mt-2 text-sm text-muted">
        Pilot gate: ≥70% indexation, ≥1.5% CTR informational, ≥2.5% CTR commercial
      </p>
      <Suspense fallback={<PseoDashboardFallback />}>
        <PseoDashboardContent />
      </Suspense>
    </>
  );
}
