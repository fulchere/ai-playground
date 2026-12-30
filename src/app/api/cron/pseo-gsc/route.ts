import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import {
  crawledNotIndexedAlert,
  indexRateDivergenceAlert,
  sendGscOpsAlert,
} from "@/lib/alerts/gsc-alerts";
import { getGscSiteUrl, isGscConfigured } from "@/lib/gsc/config";
import {
  buildGscReport,
  dateRange,
  fetchGscPageMetrics,
} from "@/lib/gsc/search-analytics";
import { getPseoDbStats } from "@/lib/pseo/db-stats";
import {
  loadInspectionSummary,
  saveGscDailySnapshot,
} from "@/lib/pseo/gsc-persistence";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isGscConfigured()) {
    return NextResponse.json({
      ok: true,
      skipped: "gsc_not_configured",
      hint: "Set GOOGLE_SERVICE_ACCOUNT_JSON in the Studio shared/.env",
    });
  }

  try {
    const stats = await getPseoDbStats();
    const publishedByTemplate: Record<string, number> = {};
    for (const [template, counts] of Object.entries(stats.byTemplate)) {
      publishedByTemplate[template] = counts.published;
    }

    const { startDate, endDate } = dateRange(28);
    const pageMetrics = await fetchGscPageMetrics(28);
    const report = buildGscReport(
      pageMetrics,
      publishedByTemplate,
      getGscSiteUrl(),
      startDate,
      endDate,
    );

    const inspection = await loadInspectionSummary(stats.published);
    await saveGscDailySnapshot(report, inspection.trueIndexRate);

    const indexRate = report.pilotGate.indexation.current;
    const alert =
      indexRate !== null && indexRate < report.pilotGate.indexation.target;

    const alerts: string[] = [];
    if (alert) {
      alerts.push(
        `Impression index rate ${indexRate !== null ? (indexRate * 100).toFixed(1) : "n/a"}% below target ${(report.pilotGate.indexation.target * 100).toFixed(0)}%`,
      );
    }

    const divergence = indexRateDivergenceAlert(
      report.totals.indexRate,
      inspection.trueIndexRate,
    );
    if (divergence) {
      await sendGscOpsAlert(divergence);
      alerts.push("index_rate_divergence");
    }

    if (inspection.fetchErrorCount > 0) {
      await sendGscOpsAlert({
        subject: "URL Inspection fetch errors",
        lines: [
          `Fetch errors: ${inspection.fetchErrorCount}`,
          `Inspected URLs in DB: ${inspection.inspectedCount}`,
          "Check /dashboard/pseo and server response times.",
        ],
      });
      alerts.push("fetch_errors");
    }

    const crawledAlert = crawledNotIndexedAlert(inspection);
    if (crawledAlert) {
      await sendGscOpsAlert(crawledAlert);
      alerts.push("crawled_not_indexed");
    }

    if (alert) {
      await sendGscOpsAlert({
        subject: "Pilot gate below target",
        lines: [
          `Impression index rate: ${indexRate !== null ? (indexRate * 100).toFixed(1) : "n/a"}%`,
          `Target: ${(report.pilotGate.indexation.target * 100).toFixed(0)}%`,
          `Published: ${stats.published}`,
          `Pages in search (28d): ${report.totals.pagesInSearch}`,
          "Publish cadence may be paused or reduced. Review /dashboard/pseo.",
        ],
      });
    }

    return NextResponse.json({
      ok: true,
      alert,
      alerts,
      snapshotSaved: true,
      report,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "GSC cron failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
