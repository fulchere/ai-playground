"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import heroPoster from "../../../public/marketing/home/hero-poster.webp";

const HERO_WIDTH = 1280;
const HERO_HEIGHT = 720;

function HeroLiveCaptureSkeleton() {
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
      </div>
      <Image
        src={heroPoster}
        alt="Screenshot capture of example.com via ForgeKit API"
        width={HERO_WIDTH}
        height={HERO_HEIGHT}
        sizes="(max-width: 1023px) 100vw, 540px"
        quality={75}
        placeholder="blur"
        className="aspect-[16/10] h-auto w-full object-cover object-top"
      />
    </div>
  );
}

export const HeroLiveCaptureLazy = dynamic(
  () =>
    import("@/components/home/HeroLiveCapture").then((m) => m.HeroLiveCapture),
  { ssr: false, loading: () => <HeroLiveCaptureSkeleton /> },
);
