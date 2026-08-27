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

const CHART_COLORS = {
  axis: "#8a8a93",
  grid: "#242728",
  apiKey: "#f97316",
  x402: "#22c55e",
  tooltipBg: "#0d0d0d",
};

type CallsOverTimePoint = {
  date: string;
  operation: string;
  apiKeyCalls: number;
  x402Settled: number;
};

export function GrowthApiTimeSeries({
  callsOverTime,
  operationLabels,
  loaded = true,
}: {
  callsOverTime: CallsOverTimePoint[];
  operations: Array<{ name: string; count: number }>;
  operationLabels: Record<string, string>;
  loaded?: boolean;
}) {
  const tooltipStyle = {
    backgroundColor: CHART_COLORS.tooltipBg,
    border: `1px solid ${CHART_COLORS.grid}`,
    borderRadius: 0,
    fontSize: "0.875rem",
  };

  const dailyTotals = useMemo(() => {
    const byDate = new Map<
      string,
      { date: string; label: string; apiKey: number; x402: number }
    >();
    for (const row of callsOverTime) {
      const existing = byDate.get(row.date) ?? {
        date: row.date,
        label: row.date.slice(5),
        apiKey: 0,
        x402: 0,
      };
      existing.apiKey += row.apiKeyCalls;
      existing.x402 += row.x402Settled;
      byDate.set(row.date, existing);
    }
    return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  }, [callsOverTime]);

  const groupedOps = useMemo(() => {
    const map = new Map<string, { apiKey: number; x402: number }>();
    for (const row of callsOverTime) {
      const cur = map.get(row.operation) ?? { apiKey: 0, x402: 0 };
      cur.apiKey += row.apiKeyCalls;
      cur.x402 += row.x402Settled;
      map.set(row.operation, cur);
    }
    return [...map.entries()]
      .map(([operation, counts]) => ({
        name: operationLabels[operation] ?? operation,
        apiKey: counts.apiKey,
        x402: counts.x402,
        total: counts.apiKey + counts.x402,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 12);
  }, [callsOverTime, operationLabels]);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold tracking-tight">API calls over time</h2>
        <p className="mt-1 text-sm text-muted">
          Daily billable calls split by API key vs x402 settlement.
        </p>
      </div>

      <div className="border border-border bg-card p-4">
        <div className="relative h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyTotals}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="apiKey"
                name="API key"
                stackId="1"
                stroke={CHART_COLORS.apiKey}
                fill={CHART_COLORS.apiKey}
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="x402"
                name="x402 settled"
                stackId="1"
                stroke={CHART_COLORS.x402}
                fill={CHART_COLORS.x402}
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
          {loaded && dailyTotals.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              No API activity in this window.
            </p>
          )}
        </div>
      </div>

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Calls by operation (API key vs x402)</h3>
        <div className="relative mt-3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={groupedOps} layout="vertical" margin={{ left: 4, right: 16 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
              <XAxis type="number" tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{ fill: CHART_COLORS.axis, fontSize: 9 }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="apiKey" name="API key" stackId="a" fill={CHART_COLORS.apiKey} />
              <Bar dataKey="x402" name="x402" stackId="a" fill={CHART_COLORS.x402} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
          {loaded && groupedOps.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              No data.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
