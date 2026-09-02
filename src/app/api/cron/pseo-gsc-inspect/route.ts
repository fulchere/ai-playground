import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import {
  crawledNotIndexedAlert,
  sendGscOpsAlert,
} from "@/lib/alerts/gsc-alerts";
import { isGscConfigured } from "@/lib/gsc/config";
import {
  inspectUrlsBatch,
  type InspectProgressEvent,
} from "@/lib/gsc/url-inspection";
import { getPseoDbStats } from "@/lib/pseo/db-stats";
import {
  getUrlsForInspection,
  loadInspectionSummary,
  upsertUrlInspections,
} from "@/lib/pseo/gsc-persistence";
import { getPublishedPagePaths } from "@/lib/pseo/page-paths";

export const maxDuration = 300;

const DAILY_INSPECT_LIMIT = 1200;
const PRIORITY_INSPECT_CAP = 50;
const INSPECT_DELAY_MS = 150;

function parseInspectLimit(request: Request): number {
  const raw = new URL(request.url).searchParams.get("limit");
  if (!raw) return DAILY_INSPECT_LIMIT;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1) return DAILY_INSPECT_LIMIT;
  return Math.min(n, DAILY_INSPECT_LIMIT);
}

function logProgress(event: InspectProgressEvent): void {
  const pct = Math.round((event.index / event.total) * 100);
  const state = event.coverageState ?? event.verdict ?? "?";
  console.log(
    `[pseo-gsc-inspect] ${event.index}/${event.total} (${pct}%) ${state} ${event.url}`,
  );
}

async function runInspection(limit: number, onProgress: (e: InspectProgressEvent) => void) {
  const stats = await getPseoDbStats();
  const publishedPaths = await getPublishedPagePaths();
  const urls = await getUrlsForInspection(publishedPaths, limit, PRIORITY_INSPECT_CAP);

  console.log(
    `[pseo-gsc-inspect] starting ${urls.length} URL(s) (limit=${limit}, delay=${INSPECT_DELAY_MS}ms)`,
  );

  const results = await inspectUrlsBatch(urls, INSPECT_DELAY_MS, onProgress);
  await upsertUrlInspections(results);

  const passCount = results.filter((r) => r.verdict === "PASS").length;
  console.log(
    `[pseo-gsc-inspect] done: ${results.length} inspected, ${passCount} PASS`,
  );

  return {
    ok: true as const,
    inspected: results.length,
    passCount,
    limit,
    publishedTotal: stats.published,
  };
}

async function sendInspectionAlerts(publishedTotal: number): Promise<string[]> {
  const alerts: string[] = [];
  const inspection = await loadInspectionSummary(publishedTotal);

  const crawledAlert = crawledNotIndexedAlert(inspection);
  if (crawledAlert) {
    await sendGscOpsAlert(crawledAlert);
    alerts.push("crawled_not_indexed");
  }

  return alerts;
}

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isGscConfigured()) {
    return NextResponse.json({
      ok: true,
      skipped: "gsc_not_configured",
    });
  }

  const limit = parseInspectLimit(request);
  const stream = new URL(request.url).searchParams.get("stream") === "1";

  try {
    if (stream) {
      const encoder = new TextEncoder();
      const body = new ReadableStream({
        async start(controller) {
          const emit = (payload: object) => {
            controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
          };

          try {
            emit({ type: "ready", limit });
            emit({ type: "start", limit });
            const summary = await runInspection(limit, (event) => {
              logProgress(event);
              emit({ type: "progress", ...event });
            });
            const alerts = await sendInspectionAlerts(summary.publishedTotal);
            emit({ type: "done", ...summary, alerts });
          } catch (err) {
            const message =
              err instanceof Error ? err.message : "GSC inspect cron failed";
            emit({ type: "error", error: message });
          } finally {
            controller.close();
          }
        },
      });

      return new Response(body, {
        headers: { "Content-Type": "application/x-ndjson; charset=utf-8" },
      });
    }

    const summary = await runInspection(limit, logProgress);
    const alerts: string[] = [];
    if (summary.inspected > 0 && summary.passCount / summary.inspected < 0.05) {
      await sendGscOpsAlert({
        subject: "Low URL Inspection PASS rate",
        lines: [
          `Inspected: ${summary.inspected}`,
          `PASS: ${summary.passCount}`,
          `Published corpus: ${summary.publishedTotal}`,
          "Sample URLs may be blocked or quality-gated.",
        ],
      });
      alerts.push("low_pass_rate");
    }
    alerts.push(...(await sendInspectionAlerts(summary.publishedTotal)));
    return NextResponse.json({ ...summary, alerts });
  } catch (err) {
    const message = err instanceof Error ? err.message : "GSC inspect cron failed";
    console.error(`[pseo-gsc-inspect] error: ${message}`);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
