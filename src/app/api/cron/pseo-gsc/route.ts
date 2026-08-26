import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { getGscSiteUrl, isGscConfigured } from "@/lib/gsc/config";
import {
  buildGscReport,
  fetchGscPageMetrics,
} from "@/lib/gsc/search-analytics";
import { getPseoDbStats } from "@/lib/pseo/db-stats";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isGscConfigured()) {
    return NextResponse.json({
      ok: true,
      skipped: "gsc_not_configured",
      hint: "Set GOOGLE_SERVICE_ACCOUNT_JSON on Vercel Production",
    });
  }

  try {
    const stats = await getPseoDbStats();
    const publishedByTemplate: Record<string, number> = {};
    for (const [template, counts] of Object.entries(stats.byTemplate)) {
      publishedByTemplate[template] = counts.published;
    }

    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - 28);

    const pageMetrics = await fetchGscPageMetrics(28);
    const report = buildGscReport(
      pageMetrics,
      publishedByTemplate,
      getGscSiteUrl(),
      start.toISOString().slice(0, 10),
      end.toISOString().slice(0, 10),
    );

    const indexRate = report.pilotGate.indexation.current;
    const alert =
      indexRate !== null && indexRate < report.pilotGate.indexation.target;

    return NextResponse.json({
      ok: true,
      alert,
      report,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "GSC cron failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
