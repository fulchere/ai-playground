"use client";

import { useEffect, useState } from "react";

type ScreenshotPreviewProps = {
  domain: string;
  alt: string;
};

/**
 * Lazy-loaded live screenshot preview for pSEO screenshot pages.
 * Uses the public screenshot API (demo rate-limited) after idle.
 */
export function ScreenshotPreview({ domain, alt }: ScreenshotPreviewProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/v1/screenshot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: `https://${domain}`,
            width: 640,
            height: 360,
            waitMs: 1500,
          }),
        });

        if (!res.ok) {
          if (!cancelled) setError(true);
          return;
        }

        const json = (await res.json()) as { jobId?: string };
        if (!json.jobId) {
          if (!cancelled) setError(true);
          return;
        }

        for (let i = 0; i < 20; i++) {
          await new Promise((r) => setTimeout(r, 1000));
          const jobRes = await fetch(`/api/v1/jobs/${json.jobId}`);
          const job = (await jobRes.json()) as { status?: string; resultUrl?: string };
          if (job.status === "completed" && job.resultUrl) {
            if (!cancelled) setSrc(job.resultUrl);
            return;
          }
          if (job.status === "failed") break;
        }
        if (!cancelled) setError(true);
      } catch {
        if (!cancelled) setError(true);
      }
    }, 1500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [domain]);

  if (error) {
    return (
      <p className="mt-4 text-sm text-muted">
        Live preview unavailable — use the demo above or{" "}
        <a href="/tools/screenshot" className="text-accent hover:underline">
          screenshot tool
        </a>
        .
      </p>
    );
  }

  if (!src) {
    return (
      <div
        className="mt-4 flex h-48 items-center justify-center rounded-lg border border-border bg-card text-sm text-muted"
        aria-busy="true"
      >
        Loading preview…
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="mt-4 w-full rounded-lg border border-border"
    />
  );
}
