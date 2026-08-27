"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { formatUsdcMicro } from "@/lib/api/catalog";

const CHART_COLORS = {
  axis: "#8a8a93",
  grid: "#242728",
  fill: "#f97316",
  settled: "#22c55e",
  challenge: "#a1a1aa",
  failed: "#ef4444",
  tooltipBg: "#0d0d0d",
};

type X402PanelProps = {
  summary: {
    challenges: number;
    settled: number;
    failed: number;
    usdcMicro: number;
    conversionPct: number | null;
  };
  byOperation: Array<{
    operation: string;
    challenges: number;
    settled: number;
    failed: number;
    usdcMicro: number;
  }>;
  overTime: Array<{
    date: string;
    challenges: number;
    settled: number;
    failed: number;
    usdcMicro: number;
  }>;
  recent: Array<{
    id: string;
    createdAt: string;
    operation: string;
    routePath: string;
    usdcMicro: number;
    network: string;
    httpStatus: number;
  }>;
  discovery: {
    challenges: number;
    settled: number;
    failed: number;
  };
  operationLabels: Record<string, string>;
  pending?: boolean;
  loaded?: boolean;
};

export function GrowthX402Panel({
  summary,
  byOperation,
  overTime,
  recent,
  discovery,
  operationLabels,
  pending = false,
  loaded = true,
}: X402PanelProps) {
  const tooltipStyle = {
    backgroundColor: CHART_COLORS.tooltipBg,
    border: `1px solid ${CHART_COLORS.grid}`,
    borderRadius: 0,
    fontSize: "0.875rem",
  };

  const usdcByOp = byOperation
    .filter((r) => r.settled > 0 || r.challenges > 0)
    .map((r) => ({
      name: operationLabels[r.operation] ?? r.operation,
      usdc: r.usdcMicro / 1_000_000,
      settled: r.settled,
      challenges: r.challenges,
    }))
    .sort((a, b) => b.usdc - a.usdc);

  const overTimeChart = overTime.map((r) => ({
    ...r,
    label: r.date.slice(5),
    usdc: r.usdcMicro / 1_000_000,
  }));

  const productChallenges = Math.max(0, summary.challenges - discovery.challenges);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold tracking-tight">x402 commerce</h2>
        <p className="mt-1 text-sm text-muted">
          Self-logged HTTP 402 challenges and USDC settlements on Base (
          eip155:8453). Discovery probes on /api and /api/v1 included.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border border-border bg-card p-4">
          <dt className="font-mono text-xs text-muted">402 challenges</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">
            <AnimatedNumber value={summary.challenges} pending={pending} />
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="font-mono text-xs text-muted">Settlements</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-green-500">
            <AnimatedNumber value={summary.settled} pending={pending} />
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="font-mono text-xs text-muted">Failed</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-400">
            <AnimatedNumber value={summary.failed} pending={pending} />
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="font-mono text-xs text-muted">USDC volume</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">
            <AnimatedNumber
              value={summary.usdcMicro}
              format={formatUsdcMicro}
              pending={pending}
            />
          </dd>
          {summary.conversionPct != null && (
            <dd className="mt-0.5 text-[10px] text-muted">
              <AnimatedNumber
                value={summary.conversionPct}
                format={(n) => `${n}% challenge→settle`}
                pending={pending}
              />
            </dd>
          )}
        </div>
      </dl>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Discovery vs product</h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">/api, /api/v1 challenges</dt>
              <dd className="font-mono tabular-nums">
                <AnimatedNumber value={discovery.challenges} pending={pending} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Product route challenges</dt>
              <dd className="font-mono tabular-nums">
                <AnimatedNumber value={productChallenges} pending={pending} />
              </dd>
            </div>
          </dl>
        </div>

        <div className="border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">USDC by operation</h3>
          <div className="relative mt-3 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usdcByOp} layout="vertical" margin={{ left: 4, right: 8 }}>
                <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fill: CHART_COLORS.axis, fontSize: 9 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="usdc" name="USDC" fill={CHART_COLORS.settled} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
            {loaded && usdcByOp.length === 0 && (
              <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                No x402 settlements yet.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Settlements over time</h3>
        <div className="relative mt-3 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overTimeChart}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <YAxis yAxisId="left" tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="settled"
                name="Settlements"
                stroke={CHART_COLORS.settled}
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="challenges"
                name="402 challenges"
                stroke={CHART_COLORS.challenge}
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="usdc"
                name="USDC"
                stroke={CHART_COLORS.fill}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
          {loaded && overTimeChart.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              No x402 activity in this window.
            </p>
          )}
        </div>
      </div>

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Recent settlements</h3>
        <div className="relative mt-3 min-h-[120px]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted">
                  <th className="px-2 py-2">Time</th>
                  <th className="px-2 py-2">Operation</th>
                  <th className="px-2 py-2">Route</th>
                  <th className="px-2 py-2 text-right">USDC</th>
                  <th className="px-2 py-2">Network</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={row.id} className="border-b border-border/50">
                    <td className="px-2 py-2 font-mono text-xs tabular-nums">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    <td className="px-2 py-2">
                      {operationLabels[row.operation] ?? row.operation}
                    </td>
                    <td className="px-2 py-2 font-mono text-xs text-muted">
                      {row.routePath}
                    </td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">
                      {formatUsdcMicro(row.usdcMicro)}
                    </td>
                    <td className="px-2 py-2 font-mono text-xs text-muted">
                      {row.network}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loaded && recent.length === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
              No settlements yet. 402 challenges from agent scanners still appear in
              the funnel above.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
