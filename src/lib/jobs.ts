import {
  applyBadgeToPdf,
  applyBadgeToPng,
  injectHtmlFooter,
  watermarkSvgLabel,
} from "@/lib/badge";
import { incrementBadgeImpressions } from "@/lib/stats/public-stats";

type JobStatus = "pending" | "processing" | "completed" | "failed";

export type RenderJob = {
  id: string;
  type: "screenshot" | "pdf";
  status: JobStatus;
  createdAt: number;
  resultUrl?: string;
  shareSlug?: string;
  error?: string;
  payload: Record<string, unknown>;
};

const jobs = new Map<string, RenderJob>();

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
  jobs.set(id, job);
  void processJob(job);
  return job;
}

export function getJob(id: string): RenderJob | undefined {
  return jobs.get(id);
}

async function processJob(job: RenderJob) {
  job.status = "processing";
  const watermark = Boolean(job.payload.watermark);
  const { url, html } = job.payload as { url?: string; html?: string };

  try {
    let renderHtml = html;
    if (watermark && renderHtml) {
      renderHtml = injectHtmlFooter(renderHtml);
    }

    const browserlessUrl = process.env.BROWSERLESS_URL?.trim();

    if (browserlessUrl && url) {
      const endpoint =
        job.type === "screenshot"
          ? `${browserlessUrl}/screenshot?token=${process.env.BROWSERLESS_TOKEN ?? ""}`
          : `${browserlessUrl}/pdf?token=${process.env.BROWSERLESS_TOKEN ?? ""}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, html: renderHtml }),
      });

      if (!res.ok) throw new Error(`Browserless error: ${res.status}`);
      let buffer = Buffer.from(await res.arrayBuffer());

      if (watermark) {
        await incrementBadgeImpressions();
        if (job.type === "screenshot") {
          buffer = Buffer.from(await applyBadgeToPng(buffer));
        } else {
          buffer = Buffer.from(await applyBadgeToPdf(buffer));
        }
      }

      const mime = job.type === "screenshot" ? "image/png" : "application/pdf";
      job.resultUrl = `data:${mime};base64,${buffer.toString("base64")}`;
    } else {
      if (job.type === "screenshot") {
        const badge = watermark
          ? watermarkSvgLabel("Made with ForgeKit")
          : "";
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect fill="#18181b" width="800" height="450"/><text x="40" y="60" fill="#fafafa" font-size="24" font-family="sans-serif">Screenshot Preview</text><text x="40" y="100" fill="#a1a1aa" font-size="14" font-family="monospace">${url ?? "no url"}</text>${badge}</svg>`;
        job.resultUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
        if (watermark) await incrementBadgeImpressions();
      } else {
        job.resultUrl = "data:application/pdf;base64,";
        job.error = "PDF generation requires BROWSERLESS_URL. Configure for production.";
        job.status = "failed";
        return;
      }
    }
    job.status = "completed";
  } catch (err) {
    job.status = "failed";
    job.error = err instanceof Error ? err.message : "Job failed";
  }
}
