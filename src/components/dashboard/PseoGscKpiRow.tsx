"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import { pctDisplay } from "@/components/dashboard/PilotGateBadge";

export function PseoGscKpiRow({
  clicks,
  impressions,
  ctr,
  avgPosition,
  pending = false,
}: {
  clicks: number;
  impressions: number;
  ctr: number | null;
  avgPosition: number | null;
  pending?: boolean;
}) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <PseoMetricCard
        label="Clicks"
        value={clicks}
        pending={pending}
        valueClassName="mt-1 text-2xl font-bold font-mono tabular-nums"
      />
      <PseoMetricCard
        label="Impressions"
        value={impressions}
        pending={pending}
        valueClassName="mt-1 text-2xl font-bold font-mono tabular-nums"
      />
      <PseoMetricCard
        label="CTR"
        value={ctr != null ? Math.round(ctr * 1_000_000) / 100 : null}
        pending={pending}
        format={(n) => `${(n / 100).toFixed(2)}%`}
        valueClassName="mt-1 text-2xl font-bold font-mono tabular-nums"
      />
      <PseoMetricCard
        label="Avg position"
        value={avgPosition != null ? Math.round(avgPosition * 10) : null}
        pending={pending}
        format={(n) => (n / 10).toFixed(1)}
        valueClassName="mt-1 text-2xl font-bold font-mono tabular-nums"
        subtitle={avgPosition == null ? "No position data" : undefined}
      />
    </div>
  );
}

/** @deprecated Use PseoGscKpiRow */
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
