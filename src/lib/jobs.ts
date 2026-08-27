import { after } from "next/server";
import {
  applyBadgeToPdf,
  injectHtmlFooter,
  watermarkSvgLabel,
} from "@/lib/badge";
import {
  buildBrowserlessBody,
  buildBrowserlessUrl,
  type CaptureJobPayload,
} from "@/lib/capture/browserless";
import {
  CaptureTooLargeError,
  readBodyCapped,
} from "@/lib/capture/read-capped";
import {
  processPdfCapture,
  processScreenshotCapture,
  type ScreenshotFormat,
} from "@/lib/capture/shot-pipeline";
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
): RenderJob {
  const id = `job_${crypto.randomUUID().replace(/-/g, "")}`;
  const job: RenderJob = {
    id,
    type,
    status: "pending",
    createdAt: Date.now(),
    payload,
  };

  memoryJobs.set(id, job);

  if (isSupabaseServiceConfigured()) {
    const supabase = createServiceClient();
    void supabase.from("render_jobs").insert({
      id: job.id,
      type: job.type,
      status: job.status,
      payload: job.payload,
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

function screenshotFormat(payload: CaptureJobPayload): ScreenshotFormat {
  return payload.format ?? "png";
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
  payload: CaptureJobPayload,
  watermark: boolean,
): Promise<{ raw: Buffer; format: ScreenshotFormat }> {
  const width = payload.width ?? 1280;
  const height = payload.height ?? 720;
  const format = screenshotFormat(payload);
  const badge = watermark ? watermarkSvgLabel("Made with ForgeKit") : "";
  const label = escapeSvgText(
    payload.url ?? (payload.html ? "html-body" : "no url"),
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect fill="#18181b" width="${width}" height="${height}"/><text x="40" y="60" fill="#fafafa" font-size="24" font-family="sans-serif">Screenshot Preview</text><text x="40" y="100" fill="#a1a1aa" font-size="14" font-family="monospace">${label}</text>${badge}</svg>`;
  const sharp = (await import("sharp")).default;
  const raw = await sharp(Buffer.from(svg)).png().toBuffer();
  return { raw, format };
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
}

async function processJob(job: RenderJob) {
  job.status = "processing";
  await persistJob(job);

  const watermark = Boolean(job.payload.watermark);
  const payload = job.payload as CaptureJobPayload & { watermark?: boolean };
  const { url, html } = payload;

  try {
    let renderHtml = html;
    if (watermark && renderHtml) {
      renderHtml = injectHtmlFooter(renderHtml);
    }

    const browserlessUrl = process.env.BROWSERLESS_URL?.trim();
    const canRender = Boolean(browserlessUrl && (url || renderHtml));

    if (canRender && browserlessUrl) {
      const capturePayload: CaptureJobPayload = {
        ...payload,
        html: renderHtml,
        paperFormat:
          job.type === "pdf"
            ? ((job.payload.format as "A4" | "Letter" | undefined) ?? "A4")
            : undefined,
      };

      const endpoint = buildBrowserlessUrl(
        browserlessUrl,
        job.type,
        process.env.BROWSERLESS_TOKEN ?? "",
        {
          blockCookieBanners: Boolean(payload.blockCookieBanners),
          blockAds: Boolean(payload.blockAds),
        },
      );

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildBrowserlessBody(job.type, capturePayload)),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Browserless error: ${res.status}`);
      }

      const raw = await readBodyCapped(res.body);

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
        const result = await processPdfCapture({
          raw,
          watermark,
          applyPdfBadge: applyBadgeToPdf,
        });
        if (watermark) await incrementBadgeImpressions();
        if ("dataUrl" in result) {
          job.resultUrl = result.dataUrl;
        } else {
          job.resultUrl = result.url;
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
    await persistJob(job);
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
