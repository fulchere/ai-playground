"use client";

import dynamic from "next/dynamic";

function PseoGscChartsSkeleton() {
  return (
    <div className="mt-8 space-y-8" aria-hidden>
      <div className="h-64 animate-pulse rounded-lg border border-border bg-card/40" />
      <div className="h-48 animate-pulse rounded-lg border border-border bg-card/30" />
    </div>
  );
}

export const PseoGscChartsLazy = dynamic(
  () =>
    import("@/components/dashboard/PseoGscCharts").then((m) => m.PseoGscCharts),
  {
    ssr: false,
    loading: () => <PseoGscChartsSkeleton />,
  },
);
