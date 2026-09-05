import { after } from "next/server";
import { injectHtmlFooter } from "@/lib/badge";
import {
  fetchBrowserlessCapture,
  isTransientBrowserlessError,
  type BrowserlessFetchResult,
} from "@/lib/capture/fetch-browserless";
import {
  CaptureTooLargeError,
} from "@/lib/capture/read-capped";
import {
  processPdfCapture,
  processScreenshotCapture,
  type ScreenshotFormat,
} from "@/lib/capture/shot-pipeline";
import { isR2Configured, presignedGetUrl } from "@/lib/storage/r2";
import { incrementBadgeImpressions } from "@/lib/stats/public-stats";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

type JobStatus = "pending" | "processing" | "completed" | "failed";

export type RenderJob = {
  id: string;
  type: "screenshot" | "pdf";
  status: JobStatus;
  createdAt: number;
  resultUrl?: string;
  displayUrl?: string;
  contentType?: string;
  shareSlug?: string;
  error?: string;
  payload: Record<string, unknown>;
  r2Key?: string;
  contentHash?: string;
  bytes?: number;
  userId?: string;
  downloadUrl?: string;
};

/** Fallback when Supabase is not configured (local/dev without service role). */
const memoryJobs = new Map<string, RenderJob>();

type JobRow = {
  id: string;
  type: "screenshot" | "pdf";
  status: JobStatus;
  payload: Record<string, unknown>;
  result_url: string | null;
  display_url: string | null;
  content_type: string | null;
  share_slug: string | null;
  error: string | null;
  r2_key: string | null;
  content_hash: string | null;
  bytes: number | null;
  user_id: string | null;
  created_at: string;
};

function rowToJob(row: JobRow): RenderJob {
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    createdAt: new Date(row.created_at).getTime(),
    resultUrl: row.result_url ?? undefined,
    displayUrl: row.display_url ?? undefined,
    contentType: row.content_type ?? undefined,
    shareSlug: row.share_slug ?? undefined,
    error: row.error ?? undefined,
    payload: row.payload ?? {},
    r2Key: row.r2_key ?? undefined,
    contentHash: row.content_hash ?? undefined,
    bytes: row.bytes ?? undefined,
    userId: row.user_id ?? undefined,
    downloadUrl: row.r2_key
      ? `/api/v1/jobs/${row.id}/download`
      : undefined,
  };
}

async function persistJob(job: RenderJob): Promise<void> {
  if (!isSupabaseServiceConfigured()) {
    memoryJobs.set(job.id, job);
    return;
  }

  const supabase = createServiceClient();
  const { error } = await supabase.from("render_jobs").upsert({
    id: job.id,
    type: job.type,
    status: job.status,
    payload: job.payload,
    result_url: job.resultUrl ?? null,
    display_url: job.displayUrl ?? null,
    content_type: job.contentType ?? null,
    share_slug: job.shareSlug ?? null,
    error: job.error ?? null,
    r2_key: job.r2Key ?? null,
    content_hash: job.contentHash ?? null,
    bytes: job.bytes ?? null,
    user_id: job.userId ?? null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("[render_jobs] persist failed", error.message);
    memoryJobs.set(job.id, job);
  }
}

export function createJob(
  type: "screenshot" | "pdf",
  payload: Record<string, unknown>,
  options?: { userId?: string },
): RenderJob {
  const id = `job_${crypto.randomUUID().replace(/-/g, "")}`;
  const job: RenderJob = {
    id,
    type,
    status: "pending",
    createdAt: Date.now(),
    payload,
    userId: options?.userId,
  };

  memoryJobs.set(id, job);

  if (isSupabaseServiceConfigured()) {
    const supabase = createServiceClient();
    void supabase.from("render_jobs").insert({
      id: job.id,
      type: job.type,
      status: job.status,
      payload: job.payload,
      user_id: job.userId ?? null,
    });
  }

  after(() => processJob(job));
  return job;
}

export async function getJob(id: string): Promise<RenderJob | undefined> {
  const cached = memoryJobs.get(id);
  if (cached && (cached.status === "completed" || cached.status === "failed")) {
    return cached;
  }

  if (isSupabaseServiceConfigured()) {
    const supabase = createServiceClient();
    const { data } = await supabase
      .from("render_jobs")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (data) {
      const job = rowToJob(data as JobRow);
      memoryJobs.set(job.id, job);
      return job;
    }
  }

  return memoryJobs.get(id);
}

function screenshotFormat(payload: Record<string, unknown>): ScreenshotFormat {
  return (payload.format as ScreenshotFormat) ?? "png";
}

function screenshotMime(format: ScreenshotFormat): string {
  if (format === "webp") return "image/webp";
  if (format === "jpeg") return "image/jpeg";
  return "image/png";
}

function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function buildPlaceholderScreenshot(
  payload: Record<string, unknown>,
  watermark: boolean,
): Promise<{ raw: Buffer; format: ScreenshotFormat }> {
  const width = (payload.width as number) ?? 1280;
  const height = (payload.height as number) ?? 720;
  const format = screenshotFormat(payload);
  const badge = watermark ? watermarkSvgLabel("Made with ForgeKit") : "";
  const label = escapeSvgText(
    (payload.url as string) ?? (payload.html ? "html-body" : "no url"),
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect fill="#140400" width="${width}" height="${height}"/><text x="40" y="60" fill="#fffbf5" font-size="24" font-family="sans-serif">Screenshot Preview</text><text x="40" y="100" fill="#b8967a" font-size="14" font-family="monospace">${label}</text>${badge}</svg>`;
  const sharp = (await import("sharp")).default;
  const raw = await sharp(Buffer.from(svg)).png().toBuffer();
  return { raw, format };
}

function watermarkSvgLabel(text: string): string {
  return `<text x="95%" y="97%" font-size="11" fill="rgba(128,128,128,0.65)" text-anchor="end" font-family="sans-serif">${text}</text>`;
}

function applyScreenshotResult(
  job: RenderJob,
  result: Awaited<ReturnType<typeof processScreenshotCapture>>,
  format: ScreenshotFormat,
): void {
  const mime = screenshotMime(format);
  if ("dataUrl" in result) {
    job.resultUrl = result.dataUrl;
    job.contentType = result.contentType ?? mime;
    return;
  }
  job.resultUrl = result.fullUrl;
  job.displayUrl = result.displayUrl;
  job.contentType = mime;
  job.contentHash = result.contentHash;
}

async function fireJobWebhook(job: RenderJob): Promise<void> {
  const webhook = job.payload.webhook as { url?: string } | undefined;
  if (!webhook?.url || job.status !== "completed") return;

  const secret = process.env.JOB_WEBHOOK_SECRET?.trim();
  const body = JSON.stringify({
    jobId: job.id,
    status: job.status,
    resultUrl: job.resultUrl,
    downloadUrl: job.downloadUrl,
    bytes: job.bytes,
    contentHash: job.contentHash,
  });

  try {
    await fetch(webhook.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(secret ? { "X-ForgeKit-Signature": secret } : {}),
      },
      body,
    });
  } catch (err) {
    console.error("[render_jobs] webhook failed", err);
  }
}

const RENDER_JOB_CAPTURE_ATTEMPTS = 3;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchBrowserlessCaptureWithRetry(
  ...args: Parameters<typeof fetchBrowserlessCapture>
): Promise<BrowserlessFetchResult> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= RENDER_JOB_CAPTURE_ATTEMPTS; attempt++) {
    try {
      return await fetchBrowserlessCapture(...args);
    } catch (err) {
      lastErr = err;
      if (
        !isTransientBrowserlessError(err) ||
        attempt === RENDER_JOB_CAPTURE_ATTEMPTS
      ) {
        throw err;
      }
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw lastErr;
}

async function processJob(job: RenderJob) {
  job.status = "processing";
  await persistJob(job);

  const watermark = Boolean(job.payload.watermark);
  const payload = job.payload;
  let renderHtml = payload.html as string | undefined;
  if (watermark && renderHtml) {
    renderHtml = injectHtmlFooter(renderHtml);
  }

  try {
    const browserlessUrl = process.env.BROWSERLESS_URL?.trim();
    const canRender = Boolean(browserlessUrl && (payload.url || renderHtml));

    if (canRender && browserlessUrl) {
      let capture: BrowserlessFetchResult;

      if (job.type === "pdf") {
        capture = await fetchBrowserlessCaptureWithRetry(
          "pdf",
          {
            url: payload.url as string | undefined,
            html: renderHtml,
            paperFormat:
              (payload.format as "A4" | "Letter" | undefined) ?? "A4",
            watermark: watermark,
          },
          { watermark },
        );
      } else {
        capture = await fetchBrowserlessCaptureWithRetry("screenshot", {
          url: payload.url as string | undefined,
          html: renderHtml,
          width: (payload.width as number) ?? 1280,
          height: (payload.height as number) ?? 720,
          format: screenshotFormat(payload),
          fullPage: Boolean(payload.fullPage),
          blockCookieBanners: Boolean(payload.blockCookieBanners),
          blockAds: Boolean(payload.blockAds),
        });
      }

      const raw = capture.raw;

      if (job.type === "screenshot") {
        const format = screenshotFormat(payload);
        const result = await processScreenshotCapture({
          raw,
          watermark,
          format,
        });
        if (watermark) await incrementBadgeImpressions();
        applyScreenshotResult(job, result, format);
      } else {
        const { applyBadgeToPdf } = await import("@/lib/badge");
        const result = await processPdfCapture({
          raw,
          watermark,
          chromiumWatermarked: watermark,
          applyPdfBadge: applyBadgeToPdf,
        });
        if (watermark) await incrementBadgeImpressions();
        if ("dataUrl" in result) {
          job.resultUrl = result.dataUrl;
        } else {
          job.resultUrl = result.url;
          job.r2Key = result.r2Key;
          job.contentHash = result.contentHash;
          job.bytes = result.bytes;
          job.downloadUrl = `/api/v1/jobs/${job.id}/download`;
        }
        job.contentType = "application/pdf";
      }
    } else if (job.type === "screenshot") {
      const { raw, format } = await buildPlaceholderScreenshot(payload, watermark);
      const result = await processScreenshotCapture({
        raw,
        watermark: false,
        format,
      });
      if (watermark) await incrementBadgeImpressions();
      applyScreenshotResult(job, result, format);
    } else {
      job.resultUrl = undefined;
      job.error =
        "PDF generation requires BROWSERLESS_URL. Configure for production.";
      job.status = "failed";
      await persistJob(job);
      return;
    }

    job.status = "completed";
    if (job.r2Key && isR2Configured()) {
      job.downloadUrl = `/api/v1/jobs/${job.id}/download`;
    }
    await persistJob(job);
    await fireJobWebhook(job);
  } catch (err) {
    job.status = "failed";
    if (err instanceof CaptureTooLargeError) {
      job.error = "Capture exceeded size limit";
    } else {
      job.error = err instanceof Error ? err.message : "Job failed";
    }
    await persistJob(job);
  }
}

export async function mintJobDownloadUrl(
  job: RenderJob,
  disposition: "inline" | "attachment" = "attachment",
): Promise<string | null> {
  if (!job.r2Key || !isR2Configured()) return job.resultUrl ?? null;

  const filename = job.contentHash
    ? `${job.contentHash}.pdf`
    : `${job.id}.pdf`;

  return presignedGetUrl(job.r2Key, {
    expiresIn: 60,
    contentType: job.contentType ?? "application/pdf",
    contentDisposition: `${disposition}; filename="${filename}"`,
  });
}
