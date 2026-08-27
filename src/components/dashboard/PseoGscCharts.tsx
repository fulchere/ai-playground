"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PLACEHOLDER_POSITION_BUCKETS } from "@/lib/dashboard/pseo-placeholders";

const COLORS = {
  axis: "#8a8a93",
  grid: "#242728",
  clicks: "#22c55e",
  impressions: "#3b82f6",
  position: "#f97316",
  tooltipBg: "#0d0d0d",
};

type DatePoint = {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

type Bucket = { bucket: string; count: number };

export function PseoGscCharts({
  dateSeries,
  positionBuckets,
  snapshotHistory,
  loaded = true,
}: {
  dateSeries: DatePoint[];
  positionBuckets: Bucket[];
  snapshotHistory: Array<{
    date: string;
    indexRate: number | null;
    trueIndexRate: number | null;
    impressions: number;
    clicks: number;
  }>;
  loaded?: boolean;
}) {
  const tooltipStyle = {
    backgroundColor: COLORS.tooltipBg,
    border: `1px solid ${COLORS.grid}`,
    borderRadius: 0,
    fontSize: "0.875rem",
  };

  const dailyChart = useMemo(
    () =>
      dateSeries.map((d) => ({
        ...d,
        label: d.date.slice(5),
        ctrPct: Math.round(d.ctr * 10000) / 100,
      })),
    [dateSeries],
  );

  const historyChart = useMemo(
    () =>
      snapshotHistory.map((d) => ({
        ...d,
        label: d.date.slice(5),
        indexPct: d.indexRate != null ? Math.round(d.indexRate * 1000) / 10 : null,
        trueIndexPct:
          d.trueIndexRate != null ? Math.round(d.trueIndexRate * 1000) / 10 : null,
      })),
    [snapshotHistory],
  );

  const bucketData =
    positionBuckets.some((b) => b.count > 0)
      ? positionBuckets
      : PLACEHOLDER_POSITION_BUCKETS;

  const hasDaily = dailyChart.length > 0;
  const hasBuckets = positionBuckets.some((b) => b.count > 0);
  const hasHistory = historyChart.length > 1;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-lg border border-border p-4">
        <p className="text-sm font-medium">28-day performance</p>
        <div className="relative mt-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyChart}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: COLORS.axis, fontSize: 11 }} />
              <YAxis tick={{ fill: COLORS.axis, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="impressions"
                stroke={COLORS.impressions}
                fill={COLORS.impressions}
                fillOpacity={0.15}
                name="Impressions"
              />
              <Area
                type="monotone"
                dataKey="clicks"
                stroke={COLORS.clicks}
                fill={COLORS.clicks}
                fillOpacity={0.15}
                name="Clicks"
              />
            </AreaChart>
          </ResponsiveContainer>
          {loaded && !hasDaily && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              No GSC time-series data yet. Check back after Google starts serving impressions.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border p-4">
        <p className="text-sm font-medium">Position buckets (pages w/ impressions)</p>
        <div className="relative mt-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bucketData}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="bucket" tick={{ fill: COLORS.axis, fontSize: 11 }} />
              <YAxis tick={{ fill: COLORS.axis, fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill={COLORS.position} name="Pages" />
            </BarChart>
          </ResponsiveContainer>
          {loaded && !hasBuckets && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              No position data yet.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border p-4 lg:col-span-2">
        <p className="text-sm font-medium">Index rate history (daily snapshots)</p>
        <div className="relative mt-4 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historyChart}>
              <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: COLORS.axis, fontSize: 11 }} />
              <YAxis tick={{ fill: COLORS.axis, fontSize: 11 }} unit="%" />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="indexPct"
                stroke={COLORS.impressions}
                fill={COLORS.impressions}
                fillOpacity={0.1}
                name="Impression index %"
              />
              <Area
                type="monotone"
                dataKey="trueIndexPct"
                stroke={COLORS.clicks}
                fill={COLORS.clicks}
                fillOpacity={0.1}
                name="URL Inspection PASS %"
              />
            </AreaChart>
          </ResponsiveContainer>
          {loaded && !hasHistory && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              Not enough snapshot history yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
