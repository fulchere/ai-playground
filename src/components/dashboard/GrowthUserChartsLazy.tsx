"use client";

import dynamic from "next/dynamic";
import { GrowthUserChartsShell } from "@/components/dashboard/GrowthUserChartsShell";

export const GrowthUserChartsLazy = dynamic(
  () =>
    import("@/components/dashboard/GrowthUserCharts").then(
      (m) => m.GrowthUserCharts,
    ),
  { ssr: false, loading: () => <GrowthUserChartsShell pending /> },
);
