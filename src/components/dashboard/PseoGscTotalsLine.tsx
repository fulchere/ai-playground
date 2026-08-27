"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { pctDisplay } from "@/components/dashboard/PilotGateBadge";

export function PseoGscTotalsLine({
  clicks,
  impressions,
  ctr,
  avgPosition,
}: {
  clicks: number;
  impressions: number;
  ctr: number | null;
  avgPosition: number | null;
}) {
  return (
    <p className="mt-3 text-xs text-muted">
      Search totals: <AnimatedNumber value={clicks} /> clicks ·{" "}
      <AnimatedNumber value={impressions} /> impressions · CTR{" "}
      {ctr != null ? pctDisplay(ctr, 2) : "-"}
      {avgPosition != null && (
        <>
          {" "}
          · avg position{" "}
          <AnimatedNumber
            value={Math.round(avgPosition * 10)}
            format={(n) => (n / 10).toFixed(1)}
          />
        </>
      )}
    </p>
  );
}
