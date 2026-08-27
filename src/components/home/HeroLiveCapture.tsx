"use client";

import { useEffect, useState } from "react";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";

const HERO_URL = "https://example.com";
const HERO_WIDTH = 1280;
const HERO_HEIGHT = 720;

function HeroSkeleton() {
  return (
    <div className="relative aspect-[16/10] bg-surface-raised">
      <div className="absolute inset-0 flex flex-col p-6">
        <div className="h-3 w-24 bg-border/80" />
        <div className="mt-4 h-2 w-full max-w-[80%] bg-border/60" />
        <div className="mt-2 h-2 w-full max-w-[65%] bg-border/40" />
        <div className="mt-8 grid flex-1 grid-cols-3 gap-3">
          <div className="border border-border/60 bg-background/40" />
          <div className="border border-border/60 bg-background/40" />
          <div className="border border-border/60 bg-background/40" />
        </div>
      </div>
      <div className="absolute bottom-3 right-3 font-mono text-[10px] tabular-nums text-muted">
        Capturing…
      </div>
    </div>
  );
}

export function HeroLiveCapture() {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        const resultUrl = await fetchDemoScreenshot({
          url: HERO_URL,
          width: HERO_WIDTH,
          height: HERO_HEIGHT,
          waitMs: 1200,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setSrc(resultUrl);
          setLoading(false);
        }
      } catch {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 800);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="structural-panel overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2">
        <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
        <span className="accent-dot ml-1" aria-hidden />
        <span className="flex-1 truncate font-mono text-[11px] text-muted">
          example.com — {HERO_WIDTH}×{HERO_HEIGHT}
        </span>
        <span className="font-mono text-[10px] tabular-nums text-muted">
          {loading ? "…" : "1 credit"}
        </span>
      </div>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt="Live screenshot capture of example.com via ForgeKit API"
          width={HERO_WIDTH}
          height={HERO_HEIGHT}
          decoding="async"
          className="aspect-[16/10] w-full object-cover object-top"
        />
      ) : (
        <HeroSkeleton />
      )}
    </div>
  );
}
