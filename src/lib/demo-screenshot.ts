/**
 * Demo screenshot fetch (shared by hero and pSEO previews).
 * Uses the public screenshot API (rate-limited, no API key).
 */
import { playgroundHeaders } from "@/lib/api/playground-headers";

export async function fetchDemoScreenshot(options: {
  url: string;
  width: number;
  height: number;
  waitMs?: number;
  signal?: AbortSignal;
}): Promise<string | null> {
  const { url, width, height, waitMs = 1500, signal } = options;

  const res = await fetch("/api/v1/screenshot", {
    method: "POST",
    headers: playgroundHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url, width, height, waitMs }),
    signal,
  });

  if (!res.ok) return null;

  const json = (await res.json()) as { jobId?: string };
  if (!json.jobId) return null;

  for (let i = 0; i < 25; i++) {
    if (signal?.aborted) return null;
    await new Promise((r) => setTimeout(r, 1000));
    const jobRes = await fetch(`/api/v1/jobs/${json.jobId}`, { signal });
    const job = (await jobRes.json()) as { status?: string; resultUrl?: string };
    if (job.status === "completed" && job.resultUrl) return job.resultUrl;
    if (job.status === "failed") return null;
  }

  return null;
}
