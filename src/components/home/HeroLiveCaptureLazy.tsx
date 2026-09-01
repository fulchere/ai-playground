"use client";

import dynamic from "next/dynamic";

function HeroLiveCaptureSkeleton() {
  return (
    <div className="structural-panel overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2">
        <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-border" aria-hidden />
        <span className="accent-dot ml-1" aria-hidden />
        <span className="flex-1 truncate font-mono text-[11px] text-muted">
          example.com · 1280×720
        </span>
        <span className="font-mono text-[10px] tabular-nums text-muted opacity-50">
          …
        </span>
      </div>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#140400]">
        {/* Wireframe skeleton blocks */}
        <div className="absolute left-[5%] top-[6%] h-[5%] w-[14%] rounded-md border border-border-subtle bg-[#1a0800]" />
        <div className="absolute left-[22.5%] top-[17%] h-[11%] w-[55%] bg-foreground" />
        <div className="absolute left-[22.5%] top-[31%] h-[2.5%] w-[38%] bg-border" />
        <div className="absolute left-[22.5%] top-[36%] h-[2.5%] w-[28%] bg-border" />
        <div className="absolute left-[5%] top-[44%] h-[22%] w-[28%] border border-border" />
        <div className="absolute left-[36%] top-[44%] h-[22%] w-[28%] border border-border" />
        <div className="absolute left-[67%] top-[44%] h-[22%] w-[28%] border border-border" />
        <div className="absolute left-[5%] top-[70%] h-[18%] w-[90%] border border-border" />
        <p className="absolute bottom-[3%] right-[4%] font-mono text-[10px] text-muted">
          Made with ForgeKit
        </p>
      </div>
    </div>
  );
}

export const HeroLiveCaptureLazy = dynamic(
  () =>
    import("@/components/home/HeroLiveCapture").then((m) => m.HeroLiveCapture),
  { ssr: false, loading: () => <HeroLiveCaptureSkeleton /> },
);
