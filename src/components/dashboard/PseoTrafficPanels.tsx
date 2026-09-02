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
import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import { PseoSubPanel } from "@/components/dashboard/PseoPanel";
import { pctDisplay } from "@/components/dashboard/PilotGateBadge";
import { gscCountryLabel, gscDeviceLabel } from "@/lib/gsc/country-label";
import { gscPagePath } from "@/lib/gsc/format-path";
import { chartColors as COLORS } from "@/lib/chart-colors";
import type { CruxOriginSummary } from "@/lib/gsc/crux";
import type {
  GscCannibalizationRow,
  GscDimensionRow,
  GscQueryRow,
} from "@/lib/gsc/search-analytics";
import type { PseoPathEngagement } from "@/lib/pseo/gsc-dashboard";

const tooltipStyle = {
  backgroundColor: COLORS.tooltipBg,
  border: `1px solid ${COLORS.grid}`,
  borderRadius: 0,
  fontSize: "0.875rem",
};

function positionClass(position: number): string {
  if (position <= 10) return "text-green-500";
  if (position <= 20) return "text-yellow-400";
  return "text-muted";
}

export function PseoTopQueriesTable({ queries }: { queries: GscQueryRow[] }) {
  if (queries.length === 0) return null;

  return (
    <PseoSubPanel title="Top queries (28d)" description="Highest-impression search terms">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="ui-label py-2 text-left">Query</th>
              <th className="ui-label py-2 text-right">Clicks</th>
              <th className="ui-label py-2 text-right">Impr.</th>
              <th className="ui-label py-2 text-right">CTR</th>
              <th className="ui-label py-2 text-right">Pos</th>
            </tr>
          </thead>
          <tbody>
            {queries.map((q) => (
              <tr key={q.query} className="border-b border-border/50">
                <td className="max-w-xs truncate py-2">{q.query}</td>
                <td className="py-2 text-right font-mono tabular-nums">
                  <AnimatedNumber value={q.clicks} />
                </td>
                <td className="py-2 text-right font-mono tabular-nums">
                  <AnimatedNumber value={q.impressions} />
                </td>
                <td className="py-2 text-right font-mono text-xs tabular-nums">
                  {pctDisplay(q.ctr, 2)}
                </td>
                <td
                  className={`py-2 text-right font-mono text-xs tabular-nums ${positionClass(q.position)}`}
                >
                  {q.position.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PseoSubPanel>
  );
}

function cannibalSeverity(pageCount: number): {
  label: string;
  className: string;
} {
  if (pageCount >= 3) {
    return { label: "High", className: "bg-red-400/10 text-red-400" };
  }
  return { label: "Watch", className: "bg-yellow-400/10 text-yellow-400" };
}

export function PseoCannibalizationPanel({
  rows,
}: {
  rows: GscCannibalizationRow[];
}) {
  if (rows.length === 0) return null;

  return (
    <PseoSubPanel
      title="Cannibalization"
      description="Multiple pages ranking for the same query — pick a canonical page or differentiate intent"
    >
      <ul className="space-y-4">
        {rows.map((c) => {
          const totalImpressions = c.pages.reduce((sum, p) => sum + p.impressions, 0);
          const severity = cannibalSeverity(c.pageCount);

          return (
            <li key={c.query} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{c.query}</p>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${severity.className}`}
                >
                  {severity.label} · {c.pageCount} pages
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {c.pages.map((p) => {
                  const share =
                    totalImpressions > 0
                      ? Math.round((p.impressions / totalImpressions) * 100)
                      : 0;
                  return (
                    <li key={p.page}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className="truncate font-mono"
                          title={p.page}
                        >
                          {gscPagePath(p.page)}
                        </span>
                        <span className="shrink-0 text-muted tabular-nums">
                          {share}% · {p.impressions} impr.
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border/50">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </PseoSubPanel>
  );
}

function buildBreakdownChart(
  rows: GscDimensionRow[],
  labelFn: (key: string) => string,
) {
  const total = rows.reduce((sum, r) => sum + r.impressions, 0);
  return rows.map((r) => ({
    key: r.key,
    label: labelFn(r.key),
    clicks: r.clicks,
    impressions: r.impressions,
    share: total > 0 ? Math.round((r.impressions / total) * 1000) / 10 : 0,
  }));
}

function HorizontalBreakdownChart({
  title,
  data,
}: {
  title: string;
  data: Array<{
    key: string;
    label: string;
    clicks: number;
    impressions: number;
    share: number;
  }>;
}) {
  if (data.length === 0) return null;

  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-sm font-medium">{title}</p>
      <div className="mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              unit="%"
              tick={{ fill: COLORS.axis, fontSize: 11 }}
              domain={[0, 100]}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={72}
              tick={{ fill: COLORS.axis, fontSize: 11 }}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value, name, item) => {
                if (name === "share") {
                  const row = item.payload as (typeof data)[number];
                  return [
                    `${value}% · ${row.clicks} clk · ${row.impressions} impr.`,
                    "Share",
                  ];
                }
                return [value, name];
              }}
            />
            <Bar dataKey="share" fill={COLORS.impressions} name="share" radius={[0, 2, 2, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PseoDeviceCountryCharts({
  deviceBreakdown,
  countryBreakdown,
}: {
  deviceBreakdown: GscDimensionRow[];
  countryBreakdown: GscDimensionRow[];
}) {
  const deviceData = useMemo(
    () => buildBreakdownChart(deviceBreakdown, gscDeviceLabel),
    [deviceBreakdown],
  );
  const countryData = useMemo(
    () => buildBreakdownChart(countryBreakdown, gscCountryLabel),
    [countryBreakdown],
  );

  if (deviceData.length === 0 && countryData.length === 0) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {deviceData.length > 0 && (
        <HorizontalBreakdownChart title="Device split" data={deviceData} />
      )}
      {countryData.length > 0 && (
        <HorizontalBreakdownChart title="Top countries" data={countryData} />
      )}
    </div>
  );
}

function formatHourLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
  });
}

export function PseoHourlyChart({
  hourlyFresh,
}: {
  hourlyFresh: Array<{ hour: string; clicks: number; impressions: number }>;
}) {
  const chartData = useMemo(
    () =>
      hourlyFresh.map((h) => ({
        ...h,
        label: formatHourLabel(h.hour),
      })),
    [hourlyFresh],
  );

  if (chartData.length === 0) return null;

  return (
    <PseoSubPanel
      title="Recent hourly activity"
      description="Near-real-time via GSC hourly API (last ~48h)"
    >
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid stroke={COLORS.grid} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: COLORS.axis, fontSize: 10 }}
              interval="preserveStartEnd"
            />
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
      </div>
    </PseoSubPanel>
  );
}

export function PseoImageSearchCard({
  imageSearch,
}: {
  imageSearch: { clicks: number; impressions: number; pagesInSearch: number };
}) {
  if (imageSearch.impressions === 0 && imageSearch.clicks === 0) return null;

  return (
    <PseoSubPanel title="Image search">
      <div className="grid gap-4 sm:grid-cols-3">
        <PseoMetricCard
          label="Clicks"
          value={imageSearch.clicks}
          valueClassName="mt-1 text-xl font-bold font-mono tabular-nums"
        />
        <PseoMetricCard
          label="Impressions"
          value={imageSearch.impressions}
          valueClassName="mt-1 text-xl font-bold font-mono tabular-nums"
        />
        <PseoMetricCard
          label="Pages in search"
          value={imageSearch.pagesInSearch}
          valueClassName="mt-1 text-xl font-bold font-mono tabular-nums"
        />
      </div>
    </PseoSubPanel>
  );
}

export function PseoSearchAppearancesList({
  searchAppearances,
}: {
  searchAppearances: GscDimensionRow[];
}) {
  if (searchAppearances.length === 0) return null;

  return (
    <PseoSubPanel title="Search appearances">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="ui-label py-2 text-left">Appearance</th>
              <th className="ui-label py-2 text-right">Clicks</th>
              <th className="ui-label py-2 text-right">Impr.</th>
            </tr>
          </thead>
          <tbody>
            {searchAppearances.map((a) => (
              <tr key={a.key} className="border-b border-border/50">
                <td className="py-2 font-mono text-xs">{a.key}</td>
                <td className="py-2 text-right font-mono tabular-nums">
                  <AnimatedNumber value={a.clicks} />
                </td>
                <td className="py-2 text-right font-mono tabular-nums">
                  <AnimatedNumber value={a.impressions} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PseoSubPanel>
  );
}

function cruxRatingClass(rating: string): string {
  if (rating === "good") return "text-green-500";
  if (rating === "needs-improvement") return "text-yellow-400";
  return "text-red-400";
}

export function PseoCruxPanel({ crux }: { crux: CruxOriginSummary }) {
  if (crux.status === "no-key") {
    return (
      <PseoSubPanel title="Origin Core Web Vitals (CrUX)">
        <p className="text-sm text-muted">
          Set <code className="font-mono">CRUX_API_KEY</code> for field CWV data.
        </p>
      </PseoSubPanel>
    );
  }

  if (crux.status === "no-data") {
    return (
      <PseoSubPanel title="Origin Core Web Vitals (CrUX)">
        <p className="text-sm text-muted">
          No CrUX data for origin yet (needs Chrome traffic).
        </p>
      </PseoSubPanel>
    );
  }

  if (crux.status === "error") {
    return (
      <PseoSubPanel title="Origin Core Web Vitals (CrUX)">
        <p className="text-sm text-red-400">{crux.error}</p>
      </PseoSubPanel>
    );
  }

  return (
    <PseoSubPanel title="Origin Core Web Vitals (CrUX)">
      {crux.collectionPeriod && (
        <p className="mb-3 text-xs text-muted">{crux.collectionPeriod}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {crux.metrics.map((m) => (
          <div key={m.key} className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted">{m.label}</p>
            <AnimatedText value={m.display} className="mt-1 block font-mono text-sm" />
            <p className={`mt-1 text-xs ${cruxRatingClass(m.rating)}`}>{m.rating}</p>
          </div>
        ))}
      </div>
    </PseoSubPanel>
  );
}

export function PseoPathEngagementTable({
  pathEngagement,
}: {
  pathEngagement: PseoPathEngagement[];
}) {
  if (pathEngagement.length === 0) return null;

  return (
    <PseoSubPanel title="pSEO path engagement (28d visits)">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="ui-label py-2 text-left">Prefix</th>
              <th className="ui-label py-2 text-right">Pageviews</th>
              <th className="ui-label py-2 text-right">Visitors</th>
            </tr>
          </thead>
          <tbody>
            {pathEngagement.map((p) => (
              <tr key={p.pathPrefix} className="border-b border-border/50">
                <td className="py-2 font-mono text-xs">{p.pathPrefix}</td>
                <td className="py-2 text-right font-mono tabular-nums">
                  <AnimatedNumber value={p.pageviews} />
                </td>
                <td className="py-2 text-right font-mono tabular-nums">
                  <AnimatedNumber value={p.uniqueVisitors} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PseoSubPanel>
  );
}

export function PseoTrafficExtras({
  topQueries,
  cannibalization,
  deviceBreakdown,
  countryBreakdown,
  imageSearch,
  searchAppearances,
  hourlyFresh,
}: {
  topQueries: GscQueryRow[];
  cannibalization: GscCannibalizationRow[];
  deviceBreakdown: GscDimensionRow[];
  countryBreakdown: GscDimensionRow[];
  imageSearch: { clicks: number; impressions: number; pagesInSearch: number };
  searchAppearances: GscDimensionRow[];
  hourlyFresh: Array<{ hour: string; clicks: number; impressions: number }>;
}) {
  return (
    <div className="space-y-8">
      <PseoTopQueriesTable queries={topQueries} />
      <PseoCannibalizationPanel rows={cannibalization} />
      <PseoDeviceCountryCharts
        deviceBreakdown={deviceBreakdown}
        countryBreakdown={countryBreakdown}
      />
      <PseoHourlyChart hourlyFresh={hourlyFresh} />
      <PseoImageSearchCard imageSearch={imageSearch} />
      <PseoSearchAppearancesList searchAppearances={searchAppearances} />
    </div>
  );
}
