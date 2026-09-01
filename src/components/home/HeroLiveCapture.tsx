"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m, useReducedMotion } from "motion/react";
import heroPoster from "../../../public/marketing/home/hero-poster.webp";
import { fetchDemoScreenshot } from "@/lib/demo-screenshot";
import {
  type CapturePhase,
  CHROME_IN_MS,
  phaseAtLeast,
  phaseBefore,
  REVEAL_SNAP_MS,
  SCANNING_MS,
  WIREFRAME_IN_MS,
} from "@/lib/hero-capture-phases";
import { EASE_OUT } from "@/lib/motion";
import { useBoundedPointer } from "@/hooks/useBoundedPointer";
import { BoundedPointerProvider } from "@/components/home/BoundedPointerContext";
import { HeroBrowserTilt } from "@/components/home/HeroBrowserTilt";
import { HeroCaptureScanLine } from "@/components/home/HeroCaptureScanLine";
import { HeroDotGrid } from "@/components/home/HeroDotGrid";
import { HeroSpotlightReveal } from "@/components/home/HeroSpotlightReveal";
import { HeroUrlTypewriter } from "@/components/home/HeroUrlTypewriter";
import { HeroWireframeScene } from "@/components/home/HeroWireframeScene";

const HERO_URL = "https://example.com";
const HERO_WIDTH = 1280;
const HERO_HEIGHT = 720;

const chromeDot = {
  hidden: { opacity: 0, transform: "scale(0.8)" },
  show: {
    opacity: 1,
    transform: "scale(1)",
    transition: { duration: 0.2, ease: EASE_OUT },
  },
};

const chromeStagger = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.02 },
  },
};

function BrowserChrome({
  phase,
  reducedMotion,
}: {
  phase: CapturePhase;
  reducedMotion: boolean | null;
}) {
  const showCredit = phaseAtLeast(phase, "complete");
  const animateChrome =
    !reducedMotion && phaseAtLeast(phase, "chromeIn");

  return (
    <div
      className="relative z-10 flex items-center gap-2 border-b border-border bg-card px-4 py-2"
      style={{ transform: "translateZ(20px)" }}
    >
      {animateChrome ? (
        <m.div
          className="flex items-center gap-2"
          variants={chromeStagger}
          initial="hidden"
          animate="show"
        >
          <m.span className="h-2 w-2 rounded-full bg-border" variants={chromeDot} aria-hidden />
          <m.span className="h-2 w-2 rounded-full bg-border" variants={chromeDot} aria-hidden />
          <m.span className="h-2 w-2 rounded-full bg-border" variants={chromeDot} aria-hidden />
          <m.span className="accent-dot ml-1" variants={chromeDot} aria-hidden />
        </m.div>
      ) : (
        <>
          <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
          <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
          <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
          <span className="accent-dot ml-1" aria-hidden />
        </>
      )}
      <span className="flex-1 truncate font-mono text-[11px] text-muted">
        <HeroUrlTypewriter phase={phase} reducedMotion={reducedMotion} />
      </span>
      <m.span
        className="font-mono text-[10px] tabular-nums text-muted"
        initial={false}
        animate={{ opacity: showCredit ? 1 : 0.5 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
      >
        {showCredit ? "1 credit" : "…"}
      </m.span>
    </div>
  );
}

function LiveSnapLayer({
  src,
  snap,
}: {
  src: string;
  snap: boolean;
}) {
  return (
    <m.div className="absolute inset-0 overflow-hidden" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- live capture may be data: or CDN URL */}
      <m.img
        src={src}
        alt=""
        width={HERO_WIDTH}
        height={HERO_HEIGHT}
        decoding="async"
        className="h-full w-full object-cover object-top"
        initial={snap ? { opacity: 0, transform: "scale(1.02)" } : false}
        animate={{ opacity: 1, transform: "scale(1)" }}
        transition={{
          opacity: { duration: 0.3, ease: EASE_OUT },
          transform: { duration: 0.2, ease: EASE_OUT },
        }}
      />
    </m.div>
  );
}

function HeroCaptureViewport({
  phase,
  src,
  interactive,
  pointerActive,
}: {
  phase: CapturePhase;
  src: string | null;
  interactive: boolean;
  pointerActive: boolean;
}) {
  const showWireframeAct1 =
    phaseBefore(phase, "revealing") && phaseAtLeast(phase, "wireframeIn");

  const showWireframeAct2 =
    interactive && phase === "complete" && pointerActive;

  const showWireframe = showWireframeAct1 || showWireframeAct2;

  const assembleWireframe =
    phase === "wireframeIn" || phase === "scanning";

  const showDotGrid =
    interactive && phaseAtLeast(phase, "wireframeIn") && phase !== "idle";

  const showScan = phase === "scanning";
  const showLive = phaseAtLeast(phase, "revealing") && src !== null;
  const showSpotlight = interactive && phase === "complete";
  const snapping = phase === "revealing";

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden bg-[#140400]"
      style={interactive ? { transform: "translateZ(40px)" } : undefined}
    >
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

      {showDotGrid ? <HeroDotGrid visible /> : null}

      {showWireframe ? (
        <HeroWireframeScene
          assemble={assembleWireframe && !showWireframeAct2}
          magneticEnabled={showWireframeAct2}
          className={
            showWireframeAct2
              ? "transition-opacity duration-300 opacity-95"
              : undefined
          }
        />
      ) : null}

      {showScan ? <HeroCaptureScanLine active /> : null}

      {showLive && src ? <LiveSnapLayer src={src} snap={snapping} /> : null}

      {showSpotlight ? (
        <HeroSpotlightReveal liveSrc={src} live={Boolean(src)} />
      ) : null}
    </div>
  );
}

function ReducedMotionViewport({
  src,
  phase,
}: {
  src: string | null;
  phase: CapturePhase;
}) {
  const showLive = phaseAtLeast(phase, "revealing") && src !== null;

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#140400]">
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
      {showLive && src ? (
        // eslint-disable-next-line @next/next/no-img-element -- live capture may be data: or CDN URL
        <img
          src={src}
          alt=""
          width={HERO_WIDTH}
          height={HERO_HEIGHT}
          decoding="async"
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300"
          style={{ opacity: 1 }}
        />
      ) : null}
    </div>
  );
}

function useCaptureRitual(reducedMotion: boolean | null) {
  const [phase, setPhase] = useState<CapturePhase>("idle");
  const [src, setSrc] = useState<string | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion === null) return;

    const controller = new AbortController();

    const onScreenshotReady = (resultUrl: string) => {
      if (controller.signal.aborted) return;
      setSrc(resultUrl);
      if (reducedMotion) {
        setPhase("complete");
        return;
      }
      setPhase("revealing");
      revealTimerRef.current = window.setTimeout(() => {
        setPhase("complete");
      }, REVEAL_SNAP_MS);
    };

    const fetchScreenshot = async () => {
      try {
        const resultUrl = await fetchDemoScreenshot({
          url: HERO_URL,
          width: HERO_WIDTH,
          height: HERO_HEIGHT,
          waitMs: 1200,
          signal: controller.signal,
        });
        if (resultUrl) onScreenshotReady(resultUrl);
      } catch {
        // Keep static poster on failure
      }
    };

    const timers: number[] = [];

    if (reducedMotion) {
      void fetchScreenshot();
    } else {
      timers.push(
        window.setTimeout(() => setPhase("chromeIn"), CHROME_IN_MS),
        window.setTimeout(() => setPhase("wireframeIn"), WIREFRAME_IN_MS),
        window.setTimeout(() => setPhase("scanning"), SCANNING_MS),
        window.setTimeout(() => void fetchScreenshot(), SCANNING_MS),
      );
    }

    return () => {
      controller.abort();
      timers.forEach((id) => window.clearTimeout(id));
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [reducedMotion]);

  return { phase, src };
}

export function HeroLiveCapture() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const pointer = useBoundedPointer(containerRef);
  const { phase, src } = useCaptureRitual(reducedMotion);

  const { interactive, active, onPointerEnter, onPointerMove, onPointerLeave } =
    pointer;

  const useReducedViewport = reducedMotion === true;

  return (
    <BoundedPointerProvider value={pointer}>
      <HeroBrowserTilt ref={containerRef}>
        <div
          className="structural-panel overflow-hidden [transform-style:preserve-3d]"
          onPointerEnter={onPointerEnter}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          <BrowserChrome phase={phase} reducedMotion={reducedMotion} />
          {useReducedViewport ? (
            <ReducedMotionViewport src={src} phase={phase} />
          ) : (
            <HeroCaptureViewport
              phase={phase}
              src={src}
              interactive={interactive}
              pointerActive={active}
            />
          )}
        </div>
      </HeroBrowserTilt>
    </BoundedPointerProvider>
  );
}
