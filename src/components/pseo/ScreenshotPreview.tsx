"use client";

import { useEffect, useState } from "react";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";

type ScreenshotPreviewProps = {
  domain: string;
  alt: string;
};

/**
 * Progressive enhancement: refreshes a live capture below the fold.
 * LCP is owned by ScreenshotLcpImage (server poster / CDN).
 */
export function ScreenshotPreview({ domain, alt }: ScreenshotPreviewProps) {
  const [src, setSrc] = useState<string | null>(null);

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
        if (!controller.signal.aborted && resultUrl) setSrc(resultUrl);
      } catch {
        // Keep server LCP image; live refresh is optional
      }
    }, 2500);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [domain]);

  if (!src) return null;

  return (
    <div className="mt-4">
      <p className="mb-2 text-xs text-muted">Live refresh</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full border border-border"
      />
    </div>
  );
}
