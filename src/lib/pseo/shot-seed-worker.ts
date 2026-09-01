import {
  BrowserlessRateLimitError,
  fetchBrowserlessCapture,
} from "@/lib/capture/fetch-browserless";
import { processScreenshotCapture } from "@/lib/capture/shot-pipeline";
import {
  hostFromUrl,
  randomJitterMs,
  SHOT_SEED_CONFIG,
} from "@/lib/pseo/shot-seed-config";
import {
  claimShotSeedBatch,
  getShotSeedQueueStats,
  markShotSeedCompleted,
  markShotSeedFailed,
  releaseShotSeedLock,
  tryShotSeedLock,
  upsertShotAsset,
  type ShotSeedBatchRow,
} from "@/lib/pseo/shot-seed-queue";

export type ShotSeedWorkerResult = {
  ok: boolean;
  skipped?: string;
  recoveredLocks?: number;
  processed: number;
  succeeded: number;
  failed: number;
  queueStats: Awaited<ReturnType<typeof getShotSeedQueueStats>>;
};

class HostLimiter {
  private readonly counts = new Map<string, number>();

  constructor(private readonly maxPerHost: number) {}

  tryAcquire(host: string): boolean {
    const n = this.counts.get(host) ?? 0;
    if (n >= this.maxPerHost) return false;
    this.counts.set(host, n + 1);
    return true;
  }

  release(host: string): void {
    const n = this.counts.get(host) ?? 0;
    if (n <= 1) this.counts.delete(host);
    else this.counts.set(host, n - 1);
  }
}

async function sleep(ms: number): Promise<void> {
  await new Promise((r) => setTimeout(r, ms));
}

async function processRow(
  row: ShotSeedBatchRow,
  hostLimiter: HostLimiter,
): Promise<"ok" | "retry" | "fail"> {
  const host = hostFromUrl(row.target_url);
  if (!hostLimiter.tryAcquire(host)) {
    await markShotSeedFailed(row.queue_id, "per-host concurrency limit", false);
    return "retry";
  }

  try {
    await sleep(randomJitterMs());

    const { raw } = await fetchBrowserlessCapture("screenshot", {
      url: row.target_url,
      width: 1280,
      height: 720,
      blockCookieBanners: true,
      blockAds: true,
    });

    const result = await processScreenshotCapture({
      raw,
      watermark: false,
      tenant: "pseo",
    });

    if ("dataUrl" in result) {
      await markShotSeedFailed(
        row.queue_id,
        "R2 not configured — cannot seed pSEO shots",
        true,
      );
      return "fail";
    }

    const r2Prefix = `shots/pseo/${result.contentHash}`;

    await upsertShotAsset({
      slug: row.slug,
      displayUrl: result.displayUrl,
      thumbUrl: result.thumbUrl,
      lqip: result.lqip,
      contentHash: result.contentHash,
      r2Prefix,
      sourceUrl: row.target_url,
    });

    await markShotSeedCompleted(row.queue_id, result.contentHash);
    return "ok";
  } catch (err) {
    const message = err instanceof Error ? err.message : "capture failed";
    const permanent =
      err instanceof BrowserlessRateLimitError ? false : message.includes("403");
    await markShotSeedFailed(row.queue_id, message, permanent);
    return permanent ? "fail" : "retry";
  } finally {
    hostLimiter.release(host);
  }
}

export async function runShotSeedWorker(options: {
  workerId?: string;
  batchSize?: number;
} = {}): Promise<ShotSeedWorkerResult> {
  const workerId = options.workerId ?? "pseo-shot-seed-cron";
  const batchSize = options.batchSize ?? SHOT_SEED_CONFIG.batchSizePerCron;

  const locked = await tryShotSeedLock();
  if (!locked) {
    const stats = await getShotSeedQueueStats();
    return {
      ok: true,
      skipped: "advisory_lock_held",
      processed: 0,
      succeeded: 0,
      failed: 0,
      queueStats: stats,
    };
  }

  let processed = 0;
  let succeeded = 0;
  let failed = 0;

  try {
    const batch = await claimShotSeedBatch(batchSize, workerId);
    const hostLimiter = new HostLimiter(SHOT_SEED_CONFIG.perHostConcurrency);
    const globalLimit = SHOT_SEED_CONFIG.globalConcurrency;

    const queue: ShotSeedBatchRow[] = [...batch];
    const inFlight = new Set<Promise<void>>();

    while (queue.length > 0 || inFlight.size > 0) {
      while (queue.length > 0 && inFlight.size < globalLimit) {
        const row = queue.shift()!;
        const task = (async () => {
          processed++;
          const outcome = await processRow(row, hostLimiter);
          if (outcome === "ok") succeeded++;
          else if (outcome === "fail") failed++;
        })();
        inFlight.add(task);
        void task.finally(() => inFlight.delete(task));
      }
      if (inFlight.size > 0) {
        await Promise.race(inFlight);
      }
    }

    const stats = await getShotSeedQueueStats();
    return { ok: true, processed, succeeded, failed, queueStats: stats };
  } finally {
    await releaseShotSeedLock();
  }
}
