"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import heroPoster from "../../../public/marketing/home/hero-poster.webp";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";

const HERO_URL = "https://example.com";
const HERO_WIDTH = 1280;
const HERO_HEIGHT = 720;

export function HeroLiveCapture() {
  const [src, setSrc] = useState<string | null>(null);
  const [live, setLive] = useState(false);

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
          setLive(true);
        }
      } catch {
        // Keep static poster on failure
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
          example.com · {HERO_WIDTH}×{HERO_HEIGHT}
        </span>
        <span className="font-mono text-[10px] tabular-nums text-muted">
          {live ? "1 credit" : "…"}
        </span>
      </div>
      <div className="relative aspect-[16/10] w-full">
        <Image
          src={heroPoster}
          alt="Screenshot capture of example.com via ForgeKit API"
          width={HERO_WIDTH}
          height={HERO_HEIGHT}
          preload
          sizes="(max-width: 1023px) 100vw, 540px"
          quality={75}
          placeholder="blur"
          className="h-full w-full object-cover object-top"
        />
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- live capture may be data: or CDN URL
          <img
            src={src}
            alt=""
            width={HERO_WIDTH}
            height={HERO_HEIGHT}
            decoding="async"
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300"
            style={{ opacity: live ? 1 : 0 }}
          />
        ) : null}
      </div>
    </div>
  );
}
