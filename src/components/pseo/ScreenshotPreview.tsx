"use client";

import { useEffect, useState } from "react";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";
import { isSyntheticPseoDomain } from "@/lib/pseo/synthetic-targets";

type ScreenshotPreviewProps = {
  domain: string;
  alt: string;
};

/**
 * Progressive enhancement: refreshes a live capture below the fold.
 * LCP is owned by ScreenshotLcpImage (server poster / CDN).
 * Skips synthetic pSEO padding domains (NXDOMAIN) that only create dashboard noise.
 */
export function ScreenshotPreview({ domain, alt }: ScreenshotPreviewProps) {
  const [src, setSrc] = useState<string | null>(null);
  const skipLive = isSyntheticPseoDomain(domain);

  useEffect(() => {
    if (skipLive) return;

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
  }, [domain, skipLive]);

  if (skipLive || !src) return null;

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
