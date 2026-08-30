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
import { chartColors as CHART_COLORS } from "@/lib/chart-colors";

type X402Summary = {
  challenges: number;
  settled: number;
  failed: number;
  usdcMicro: number;
  conversionPct: number | null;
};

type X402PanelProps = {
  product: X402Summary;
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
  overTimeDiscovery: Array<{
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
  recentFailures: Array<{
    id: string;
    createdAt: string;
    operation: string;
    routePath: string;
    httpStatus: number;
    errorMessage: string | null;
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

function mergeOverTimeChart(
  product: X402PanelProps["overTime"],
  discovery: X402PanelProps["overTimeDiscovery"],
) {
  const byDate = new Map<
    string,
    {
      date: string;
      challenges: number;
      discoveryChallenges: number;
      settled: number;
      failed: number;
      usdcMicro: number;
    }
  >();

  for (const row of product) {
    byDate.set(row.date, {
      date: row.date,
      challenges: row.challenges,
      discoveryChallenges: 0,
      settled: row.settled,
      failed: row.failed,
      usdcMicro: row.usdcMicro,
    });
  }

  for (const row of discovery) {
    const existing = byDate.get(row.date);
    if (existing) {
      existing.discoveryChallenges = row.challenges;
    } else {
      byDate.set(row.date, {
        date: row.date,
        challenges: 0,
        discoveryChallenges: row.challenges,
        settled: 0,
        failed: 0,
        usdcMicro: 0,
      });
    }
  }

  return [...byDate.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((row) => ({
      ...row,
      label: row.date.slice(5),
      usdc: row.usdcMicro / 1_000_000,
    }));
}

export function GrowthX402Panel({
  product,
  byOperation,
  overTime,
  overTimeDiscovery,
  recent,
  recentFailures,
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
    .filter((r) => r.settled > 0 || r.challenges > 0 || r.failed > 0)
    .map((r) => ({
      name: operationLabels[r.operation] ?? r.operation,
      usdc: r.usdcMicro / 1_000_000,
      settled: r.settled,
      challenges: r.challenges,
    }))
    .sort((a, b) => b.usdc - a.usdc);

  const overTimeChart = mergeOverTimeChart(overTime, overTimeDiscovery);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold tracking-tight">x402 commerce</h2>
        <p className="mt-1 text-sm text-muted">
          Product route challenges and USDC settlements on Base (eip155:8453).
          Scanner probes on /api and /api/v1 are tracked separately below.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">Product 402 challenges</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">
            <AnimatedNumber value={product.challenges} pending={pending} />
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">Settlements</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-success">
            <AnimatedNumber value={product.settled} pending={pending} />
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">Failed payments</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-error">
            <AnimatedNumber value={product.failed} pending={pending} />
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">USDC volume</dt>
          <dd className="mt-1 font-mono text-2xl font-bold tabular-nums">
            <AnimatedNumber
              value={product.usdcMicro}
              format={formatUsdcMicro}
              pending={pending}
            />
          </dd>
          {product.conversionPct != null && (
            <dd className="mt-0.5 text-[10px] text-muted">
              <AnimatedNumber
                value={product.conversionPct}
                format={(n) => `${n}% challenge→settle`}
                pending={pending}
              />
            </dd>
          )}
        </div>
      </dl>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Discovery scanners</h3>
          <p className="mt-1 text-xs text-muted">
            GET /api and GET /api/v1 — agent-readiness probes (not billable).
          </p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">402 challenges</dt>
              <dd className="font-mono tabular-nums">
                <AnimatedNumber value={discovery.challenges} pending={pending} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Failed</dt>
              <dd className="font-mono tabular-nums">
                <AnimatedNumber value={discovery.failed} pending={pending} />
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
        <p className="mt-1 text-xs text-muted">
          Solid lines: product routes. Dashed: discovery scanner probes.
        </p>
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
                name="Product 402"
                stroke={CHART_COLORS.challenge}
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="discoveryChallenges"
                name="Discovery 402"
                stroke={CHART_COLORS.axis}
                strokeWidth={1.5}
                strokeDasharray="4 4"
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

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Recent settlements</h3>
          <div className="relative mt-3 min-h-[120px]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="ui-label border-b border-border text-left">
                    <th className="px-2 py-2">Time</th>
                    <th className="px-2 py-2">Operation</th>
                    <th className="px-2 py-2">Route</th>
                    <th className="px-2 py-2 text-right">USDC</th>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loaded && recent.length === 0 && (
              <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
                No settlements yet. Fund the payer wallet and run discovery:settle-bazaar.
              </p>
            )}
          </div>
        </div>

        <div className="border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Recent payment failures</h3>
          <div className="relative mt-3 min-h-[120px]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="ui-label border-b border-border text-left">
                    <th className="px-2 py-2">Time</th>
                    <th className="px-2 py-2">Route</th>
                    <th className="px-2 py-2">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {recentFailures.map((row) => (
                    <tr key={row.id} className="border-b border-border/50">
                      <td className="px-2 py-2 font-mono text-xs tabular-nums">
                        {new Date(row.createdAt).toLocaleString()}
                      </td>
                      <td className="px-2 py-2 font-mono text-xs text-muted">
                        {row.routePath}
                      </td>
                      <td
                        className="max-w-[200px] truncate px-2 py-2 text-xs text-error"
                        title={row.errorMessage ?? undefined}
                      >
                        {row.errorMessage ?? `HTTP ${row.httpStatus}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loaded && recentFailures.length === 0 && (
              <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
                No failed payment attempts. Unpaid 402 probes count as challenges, not failures.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
