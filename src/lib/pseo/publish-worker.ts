import { getGscSiteUrl, isGscConfigured } from "@/lib/gsc/config";
import {
  buildGscReport,
  dateRange,
  fetchGscPageMetrics,
} from "@/lib/gsc/search-analytics";
import { pathsToIndexNowUrls, pingIndexNow } from "@/lib/pseo/indexnow";
import { decidePublishCadence } from "@/lib/pseo/pilot-gate";
import {
  getPublishQueueStats,
  publishDueBatch,
  recoverStalePublishLocks,
  type PublishedPageRow,
} from "@/lib/pseo/publish-queue";
import { getPseoDbStats } from "@/lib/pseo/db-stats";

export type PublishWorkerResult = {
  ok: boolean;
  dryRun: boolean;
  cadence: ReturnType<typeof decidePublishCadence>;
  recoveredLocks: number;
  published: PublishedPageRow[];
  indexNow: { ok: boolean; status: number; urlCount: number; skipped?: string };
  queueStats: Awaited<ReturnType<typeof getPublishQueueStats>>;
};

export async function runPublishWorker(options: {
  dryRun?: boolean;
  workerId?: string;
} = {}): Promise<PublishWorkerResult> {
  const dryRun = options.dryRun ?? false;
  const workerId = options.workerId ?? "pseo-publish-cron";

  const recoveredLocks = dryRun ? 0 : await recoverStalePublishLocks();

  let cadence = decidePublishCadence(null);
  if (isGscConfigured()) {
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
      cadence = decidePublishCadence(report.pilotGate.indexation.current, report.segments);
    } catch {
      // default cadence when GSC fetch fails
    }
  }

  const queueStats = await getPublishQueueStats();

  if (dryRun || cadence.paused || cadence.batchLimit <= 0) {
    return {
      ok: true,
      dryRun,
      cadence,
      recoveredLocks,
      published: [],
      indexNow: { ok: true, status: 0, urlCount: 0, skipped: dryRun ? "dry_run" : "paused" },
      queueStats,
    };
  }

  const published = await publishDueBatch(
    cadence.batchLimit,
    workerId,
    cadence.excludedTemplates,
  );

  const paths = published.map((row) => row.page_path).filter(Boolean);
  const indexNow = dryRun
    ? { ok: true, status: 0, urlCount: paths.length, skipped: "dry_run" }
    : await pingIndexNow(pathsToIndexNowUrls(paths));

  return {
    ok: true,
    dryRun,
    cadence,
    recoveredLocks,
    published,
    indexNow,
    queueStats,
  };
}
