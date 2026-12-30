import { Suspense } from "react";
import { PseoGscShell, PseoStatsShell } from "@/components/dashboard/PseoDashboardShell";
import { PseoGscChartsLazy } from "@/components/dashboard/PseoGscChartsLazy";
import { PseoGscKpiRow } from "@/components/dashboard/PseoGscKpiRow";
import { PseoPublishQueuePanel } from "@/components/dashboard/PseoPublishQueuePanel";
import { PseoShotSeedPanel } from "@/components/dashboard/PseoShotSeedPanel";
import {
  PseoInspectionPanel,
  PseoSitemapsTable,
  PseoZeroImpressionTable,
} from "@/components/dashboard/PseoGscPanels";
import { PseoPanel, PseoSubPanel } from "@/components/dashboard/PseoPanel";
import { PseoTrafficExtras, PseoCruxPanel, PseoPathEngagementTable } from "@/components/dashboard/PseoTrafficPanels";
import { PilotGateBadge } from "@/components/dashboard/PilotGateBadge";
import { PseoPageStatsGrid, PseoSegmentTable } from "@/components/dashboard/PseoStatsBlocks";
import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { getPseoDbStats, getJsonIndexableTotal } from "@/lib/pseo/db-stats";
import { getGscDashboardData } from "@/lib/pseo/gsc-stats";
import { getPublishQueueStats } from "@/lib/pseo/publish-queue";
import { getShotSeedQueueStats } from "@/lib/pseo/shot-seed-queue";
import { getLivePublishCadence } from "@/lib/pseo/publish-worker";
import { buildPruneReport } from "@/lib/pseo/prune-candidates";

function buildSegments(stats: Awaited<ReturnType<typeof getPseoDbStats>>) {
  return Object.entries(stats.byTemplate)
    .filter(([t]) => t !== "hub")
    .map(([name, counts]) => ({
      name,
      published: counts.published,
      noindex: counts.noindex,
    }))
    .sort((a, b) => b.published + b.noindex - (a.published + a.noindex));
}

async function PseoStatsSection() {
  const stats = await getPseoDbStats();
  const queueStats = await getPublishQueueStats();
  const shotSeedStats = await getShotSeedQueueStats();
  const pruneReport = await buildPruneReport(0);
  const cadence = await getLivePublishCadence();

  return (
    <>
      <p className="mt-1 text-xs text-muted">
        Data source:{" "}
        {stats.source === "database"
          ? "Studio Postgres (live)"
          : "JSON fallback; run npm run pseo:seed"}
        {stats.lastUpdated && (
          <>
            {" "}
            · Last updated:{" "}
            <AnimatedText value={new Date(stats.lastUpdated).toLocaleString()} />
          </>
        )}
      </p>

      <PseoPageStatsGrid
        totalPages={stats.totalPages}
        published={stats.published}
        noindex={stats.noindex}
        linkCount={stats.linkCount}
      />

      <PseoPublishQueuePanel
        stats={queueStats}
        cadence={cadence}
        pruneCandidateCount={
          pruneReport.configured ? pruneReport.candidateCount : null
        }
      />

      <PseoShotSeedPanel stats={shotSeedStats} />
    </>
  );
}

async function PseoGscSection() {
  const stats = await getPseoDbStats();
  const gsc = await getGscDashboardData(stats);
  const segments = buildSegments(stats);
  const gscByTemplate = gsc.configured
    ? new Map(gsc.segments.map((s) => [s.template, s]))
    : null;

  return (
    <>
      <section className="mt-10">
        <h2 className="text-lg font-semibold">Google Search Console</h2>
        {!gsc.configured ? (
          <div className="mt-3 min-h-[120px] rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4 text-sm">
            <p className="font-medium text-yellow-400">GSC not connected</p>
            <p className="mt-2 text-muted">{gsc.setupHint}</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-muted">
              <li>Create a GCP service account and enable Search Console API</li>
              <li>
                Add the service account email as a user on the{" "}
                <code className="font-mono">useforgekit.dev</code> property in GSC
              </li>
              <li>
                Set <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_JSON</code> in
                the Studio shared/.env (full JSON)
              </li>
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

            <PseoGscKpiRow
              clicks={gsc.totals.clicks}
              impressions={gsc.totals.impressions}
              ctr={gsc.totals.ctr}
              avgPosition={gsc.totals.avgPosition}
            />

            <div className="mt-8">
              <PseoGscChartsLazy
                dateSeries={gsc.dateSeries}
                positionBuckets={gsc.positionBuckets}
                snapshotHistory={gsc.snapshotHistory}
                loaded
              />
            </div>

            <div className="mt-10 space-y-10">
              <PseoPanel
                title="Indexation health"
                description="URL Inspection verdicts, sitemap status, and pages missing impressions"
              >
                <div className="space-y-8">
                  <PseoSubPanel title="URL Inspection">
                    <PseoInspectionPanel
                      inspection={gsc.inspection}
                      impressionIndexRate={gsc.totals.indexRate}
                      loaded
                    />
                  </PseoSubPanel>

                  <PseoSubPanel title="Sitemaps">
                    <PseoSitemapsTable sitemaps={gsc.sitemaps} loaded />
                  </PseoSubPanel>

                  <PseoSubPanel
                    title={`Zero-impression pages (${gsc.zeroImpressionCount})`}
                  >
                    <PseoZeroImpressionTable
                      pages={gsc.zeroImpressionPages}
                      totalCount={gsc.zeroImpressionCount}
                    />
                  </PseoSubPanel>
                </div>
              </PseoPanel>

              <PseoPanel
                title="Traffic insights"
                description="Search queries, audience breakdown, and near-real-time activity"
              >
                <PseoTrafficExtras
                  topQueries={gsc.topQueries}
                  cannibalization={gsc.cannibalization}
                  deviceBreakdown={gsc.deviceBreakdown}
                  countryBreakdown={gsc.countryBreakdown}
                  imageSearch={gsc.imageSearch}
                  searchAppearances={gsc.searchAppearances}
                  hourlyFresh={gsc.hourlyFresh}
                />
              </PseoPanel>

              <PseoPanel
                title="Quality"
                description="Field Core Web Vitals and on-site engagement by path prefix"
              >
                <div className="space-y-8">
                  <PseoCruxPanel crux={gsc.crux} />
                  <PseoPathEngagementTable pathEngagement={gsc.pathEngagement} />
                </div>
              </PseoPanel>
            </div>
          </>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Per-template segments</h2>
        <p className="mt-1 text-sm text-muted">
          Published counts and GSC index rate by template — target ≥70% indexation
        </p>
        <PseoSegmentTable segments={segments} gscByTemplate={gscByTemplate} />
      </section>

      <p className="mt-8 text-sm text-muted">
        Static build indexable URLs: ~<AnimatedNumber value={getJsonIndexableTotal()} />.
        Competitors in DB: <AnimatedNumber value={stats.competitorCount} />.
        Data points: <AnimatedNumber value={stats.dataPointCount} />.
      </p>
      <p className="mt-2 text-xs text-muted">
        Impression index rate = published pages with ≥1 impression in GSC (28d). True
        index rate uses URL Inspection PASS verdict. New sites may show 0% until Google
        crawls.
      </p>
    </>
  );
}

export default function PseoMonitoringDashboard() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">pSEO ops</h1>
      <p className="mt-2 text-sm text-muted">
        Pilot gate: ≥70% indexation, ≥1.5% CTR informational, ≥2.5% CTR commercial
      </p>

      <Suspense fallback={<PseoStatsShell pending />}>
        <PseoStatsSection />
      </Suspense>

      <Suspense fallback={<PseoGscShell pending />}>
        <PseoGscSection />
      </Suspense>
    </>
  );
}
