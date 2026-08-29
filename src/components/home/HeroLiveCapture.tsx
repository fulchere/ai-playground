"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import heroPoster from "../../../public/marketing/home/hero-poster.webp";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";
import { useBoundedPointer } from "@/hooks/useBoundedPointer";
import { BoundedPointerProvider } from "@/components/home/BoundedPointerContext";
import { HeroBrowserTilt } from "@/components/home/HeroBrowserTilt";
import { HeroWireframeScene } from "@/components/home/HeroWireframeScene";
import { HeroSpotlightReveal } from "@/components/home/HeroSpotlightReveal";
import { HeroDotGrid } from "@/components/home/HeroDotGrid";
import { HeroLineWarp } from "@/components/home/HeroLineWarp";

const HERO_URL = "https://example.com";
const HERO_WIDTH = 1280;
const HERO_HEIGHT = 720;

function BrowserChrome({ live }: { live: boolean }) {
  return (
    <div
      className="relative z-10 flex items-center gap-2 border-b border-border bg-card px-4 py-2"
      style={{ transform: "translateZ(20px)" }}
    >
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
  );
}

function StaticViewport({
  src,
  live,
}: {
  src: string | null;
  live: boolean;
}) {
  return (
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
  );
}

function InteractiveViewport({
  src,
  live,
}: {
  src: string | null;
  live: boolean;
}) {
  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden"
      style={{ transform: "translateZ(40px)" }}
    >
      <HeroDotGrid />
      <HeroWireframeScene variant="wireframe" />
      <HeroSpotlightReveal liveSrc={src} live={live} />
      <HeroLineWarp />
    </div>
  );
}

export function HeroLiveCapture() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointer = useBoundedPointer(containerRef);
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

  const { interactive, onPointerEnter, onPointerMove, onPointerLeave } =
    pointer;

  return (
    <BoundedPointerProvider value={pointer}>
      <HeroBrowserTilt ref={containerRef}>
        <div
          className="structural-panel overflow-hidden [transform-style:preserve-3d]"
          onPointerEnter={onPointerEnter}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          <BrowserChrome live={live} />
          {interactive ? (
            <InteractiveViewport src={src} live={live} />
          ) : (
            <StaticViewport src={src} live={live} />
          )}
        </div>
      </HeroBrowserTilt>
    </BoundedPointerProvider>
  );
}
