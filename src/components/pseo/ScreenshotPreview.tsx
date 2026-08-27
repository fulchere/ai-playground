"use client";

import { useEffect, useState } from "react";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";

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
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        const resultUrl = await fetchDemoScreenshot({
          url: `https://${domain}`,
          width: 640,
          height: 360,
          waitMs: 1500,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          if (resultUrl) setSrc(resultUrl);
          else setError(true);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }, 1500);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [domain]);

  if (error) {
    return (
      <p className="mt-4 text-sm text-muted">
        Live preview unavailable — use the demo above or{" "}
        <a href="/tools/screenshot" className="text-foreground underline-offset-4 hover:underline">
          screenshot tool
        </a>
        .
      </p>
    );
  }

  if (!src) {
    return (
      <div
        className="mt-4 flex h-48 items-center justify-center border border-border bg-card text-sm text-muted"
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
      className="mt-4 w-full border border-border"
    />
  );
}
