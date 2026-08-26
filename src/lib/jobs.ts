type JobStatus = "pending" | "processing" | "completed" | "failed";

export type RenderJob = {
  id: string;
  type: "screenshot" | "pdf";
  status: JobStatus;
  createdAt: number;
  resultUrl?: string;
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
  processJob(job);
  return job;
}

export function getJob(id: string): RenderJob | undefined {
  return jobs.get(id);
}

async function processJob(job: RenderJob) {
  job.status = "processing";
  try {
    const browserlessUrl = process.env.BROWSERLESS_URL?.trim();
    const { url, html } = job.payload as { url?: string; html?: string };

    if (browserlessUrl && url) {
      const endpoint =
        job.type === "screenshot"
          ? `${browserlessUrl}/screenshot?token=${process.env.BROWSERLESS_TOKEN ?? ""}`
          : `${browserlessUrl}/pdf?token=${process.env.BROWSERLESS_TOKEN ?? ""}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, html }),
      });

      if (!res.ok) throw new Error(`Browserless error: ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      const b64 = buffer.toString("base64");
      job.resultUrl = `data:${job.type === "screenshot" ? "image/png" : "application/pdf"};base64,${b64}`;
    } else {
      // Dev fallback: placeholder response
      if (job.type === "screenshot") {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect fill="#18181b" width="800" height="450"/><text x="40" y="60" fill="#fafafa" font-size="24" font-family="sans-serif">Screenshot Preview</text><text x="40" y="100" fill="#a1a1aa" font-size="14" font-family="monospace">${url ?? "no url"}</text></svg>`;
        job.resultUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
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
