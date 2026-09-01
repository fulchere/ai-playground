"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import {
  GrowthRecentApiKeysTable,
  type RecentApiKeyRow,
} from "@/components/dashboard/GrowthRecentApiKeysTable";
import { chartColors as CHART_COLORS } from "@/lib/chart-colors";

export type ApiKeysSummary = {
  keysCreated: number;
  keysRevoked: number;
  activeKeys: number;
  neverUsedKeys: number;
  dormantKeys30d: number;
  keysUsedInWindow: number;
  secretKeys: number;
  publishableKeys: number;
  usersWithKeys: number;
  distinctActiveCallers: number;
  avgKeysPerUser: number;
  medianHoursSignupToKey: number | null;
  medianHoursKeyToFirstCall: number | null;
  medianHoursSignupToFirstCall: number | null;
};

export type ActivationFunnel = {
  signups: number;
  withKey: number;
  withFirstCall: number;
  blockedNoKey: number;
  signupToKeyPct: number;
  keyToCallPct: number;
  signupToCallPct: number;
};

type CreatedOverTimePoint = {
  date: string;
  keysCreated: number;
  keysRevoked: number;
  keysAutoCreated: number;
  keysManualCreated: number;
};

type ActivationsOverTimePoint = {
  date: string;
  count: number;
};

type SignupPoint = {
  date: string;
  count: number;
};

type UsageByKeyTypeRow = {
  keyType: string;
  callCount: number;
  creditsSum: number;
  uniqueKeys: number;
  uniqueUsers: number;
};

type RecentActivationRow = {
  userId: string;
  userEmail: string | null;
  signupAt: string;
  firstKeyAt: string | null;
  firstCallAt: string;
  hoursSignupToCall: number;
  firstOperation: string;
};

type GrowthApiKeysPanelProps = {
  summary: ApiKeysSummary;
  funnel: ActivationFunnel;
  createdOverTime: CreatedOverTimePoint[];
  activationsOverTime: ActivationsOverTimePoint[];
  signups: SignupPoint[];
  usageByKeyType: UsageByKeyTypeRow[];
  recent: {
    rows: RecentApiKeyRow[];
    total: number;
    limit: number;
    offset: number;
  };
  recentActivations: RecentActivationRow[];
  days: number;
  onKeyPageChange: (offset: number) => void;
  pending?: boolean;
  loaded?: boolean;
};

function utcDayBounds(
  days: number,
  pointDates: string[],
): { startUtcMs: number; endUtcMs: number } {
  const end = new Date();
  const endUtcMs = Date.UTC(
    end.getUTCFullYear(),
    end.getUTCMonth(),
    end.getUTCDate(),
  );

  if (days === 0) {
    if (pointDates.length === 0) {
      return { startUtcMs: endUtcMs, endUtcMs };
    }
    const minKey = pointDates.reduce(
      (min, d) => (d < min ? d : min),
      pointDates[0]!,
    );
    const parts = minKey.split("-").map(Number);
    return { startUtcMs: Date.UTC(parts[0]!, parts[1]! - 1, parts[2]!), endUtcMs };
  }

  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return {
    startUtcMs: Date.UTC(
      start.getUTCFullYear(),
      start.getUTCMonth(),
      start.getUTCDate(),
    ),
    endUtcMs,
  };
}

function fillCreatedRange(
  points: CreatedOverTimePoint[],
  days: number,
): Array<CreatedOverTimePoint & { label: string }> {
  const byDate = new Map(points.map((p) => [p.date, p]));
  const { startUtcMs, endUtcMs } = utcDayBounds(
    days,
    points.map((p) => p.date),
  );

  const out: Array<CreatedOverTimePoint & { label: string }> = [];
  const cur = new Date(startUtcMs);
  while (cur.getTime() <= endUtcMs) {
    const key = cur.toISOString().slice(0, 10);
    const d = cur.getUTCDate();
    const m = cur.getUTCMonth() + 1;
    const row = byDate.get(key);
    out.push({
      date: key,
      label: `${m}/${d}`,
      keysCreated: row?.keysCreated ?? 0,
      keysRevoked: row?.keysRevoked ?? 0,
      keysAutoCreated: row?.keysAutoCreated ?? 0,
      keysManualCreated: row?.keysManualCreated ?? 0,
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

function fillFunnelVelocityRange(
  signups: SignupPoint[],
  created: CreatedOverTimePoint[],
  activations: ActivationsOverTimePoint[],
  days: number,
): Array<{
  date: string;
  label: string;
  signups: number;
  keysCreated: number;
  activations: number;
}> {
  const signupByDate = new Map(signups.map((p) => [p.date, p.count]));
  const createdByDate = new Map(created.map((p) => [p.date, p.keysCreated]));
  const activationByDate = new Map(activations.map((p) => [p.date, p.count]));
  const allDates = [
    ...signups.map((p) => p.date),
    ...created.map((p) => p.date),
    ...activations.map((p) => p.date),
  ];
  const { startUtcMs, endUtcMs } = utcDayBounds(days, allDates);

  const out: Array<{
    date: string;
    label: string;
    signups: number;
    keysCreated: number;
    activations: number;
  }> = [];
  const cur = new Date(startUtcMs);
  while (cur.getTime() <= endUtcMs) {
    const key = cur.toISOString().slice(0, 10);
    const d = cur.getUTCDate();
    const m = cur.getUTCMonth() + 1;
    out.push({
      date: key,
      label: `${m}/${d}`,
      signups: signupByDate.get(key) ?? 0,
      keysCreated: createdByDate.get(key) ?? 0,
      activations: activationByDate.get(key) ?? 0,
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

function formatHours(hours: number | null): string {
  if (hours == null) return "-";
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 48) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}

function truncate(value: string | null, max = 24): string {
  if (!value) return "-";
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function GrowthApiKeysPanel({
  summary,
  funnel,
  createdOverTime,
  activationsOverTime,
  signups,
  usageByKeyType,
  recent,
  recentActivations,
  days,
  onKeyPageChange,
  pending = false,
  loaded = true,
}: GrowthApiKeysPanelProps) {
  const tooltipStyle = {
    backgroundColor: CHART_COLORS.tooltipBg,
    border: `1px solid ${CHART_COLORS.grid}`,
    borderRadius: 0,
    fontSize: "0.875rem",
  };

  const filledCreated = useMemo(
    () => fillCreatedRange(createdOverTime, days),
    [createdOverTime, days],
  );

  const filledActivations = useMemo(() => {
    const byDate = new Map(activationsOverTime.map((p) => [p.date, p.count]));
    const { startUtcMs, endUtcMs } = utcDayBounds(
      days,
      activationsOverTime.map((p) => p.date),
    );
    const out: Array<{ date: string; label: string; count: number }> = [];
    const cur = new Date(startUtcMs);
    while (cur.getTime() <= endUtcMs) {
      const key = cur.toISOString().slice(0, 10);
      const d = cur.getUTCDate();
      const m = cur.getUTCMonth() + 1;
      out.push({
        date: key,
        label: `${m}/${d}`,
        count: byDate.get(key) ?? 0,
      });
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return out;
  }, [activationsOverTime, days]);

  const funnelVelocity = useMemo(
    () =>
      fillFunnelVelocityRange(
        signups,
        createdOverTime,
        activationsOverTime,
        days,
      ),
    [signups, createdOverTime, activationsOverTime, days],
  );

  const usageByTypeChart = usageByKeyType.map((r) => ({
    name: r.keyType,
    calls: r.callCount,
    keys: r.uniqueKeys,
    users: r.uniqueUsers,
  }));

  const kpiCards: Array<{
    label: string;
    value: number;
    hint?: string;
    format?: (n: number) => string;
  }> = [
    {
      label: "Keys created",
      value: summary.keysCreated,
      hint: "In selected window",
    },
    {
      label: "Keys revoked",
      value: summary.keysRevoked,
      hint: "In selected window",
    },
    {
      label: "Active keys",
      value: summary.activeKeys,
      hint: "Non-revoked, all time",
    },
    {
      label: "Users with a key",
      value: summary.usersWithKeys,
    },
    {
      label: "Activation rate",
      value: funnel.signupToCallPct,
      format: (n) => `${n}%`,
      hint: `Target >40% · ${funnel.withFirstCall.toLocaleString()} / ${funnel.signups.toLocaleString()} signups`,
    },
    {
      label: "Signup → key",
      value: funnel.signupToKeyPct,
      format: (n) => `${n}%`,
      hint: `${funnel.withKey.toLocaleString()} with a key`,
    },
    {
      label: "Key → first call",
      value: funnel.keyToCallPct,
      format: (n) => `${n}%`,
      hint: "Of users with a key",
    },
    {
      label: "Never used",
      value: summary.neverUsedKeys,
      hint: "Active keys, no last_used_at",
    },
    {
      label: "Dormant (30d)",
      value: summary.dormantKeys30d,
      hint: "No use in 30 days or never used",
    },
    {
      label: "Keys used in window",
      value: summary.keysUsedInWindow,
      hint: "Distinct keys with API calls",
    },
    {
      label: "Avg keys / user",
      value: summary.avgKeysPerUser,
      format: (n) => n.toLocaleString(undefined, { maximumFractionDigits: 2 }),
    },
    {
      label: "Secret keys",
      value: summary.secretKeys,
      hint: `${summary.publishableKeys} publishable`,
    },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold tracking-tight">API keys & activation</h2>
        <p className="mt-1 text-sm text-muted">
          Key creation, revocation, and signup→key→first-call funnel for the
          selected UTC window.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="border border-border bg-card p-4">
            <dt className="ui-label">{card.label}</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
              <AnimatedNumber
                value={card.value}
                format={card.format}
                pending={pending}
              />
            </dd>
            {card.hint && (
              <dd className="mt-0.5 text-[10px] text-muted">{card.hint}</dd>
            )}
          </div>
        ))}
      </dl>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">Median signup → key</dt>
          <dd className="mt-1 font-mono text-lg font-bold tabular-nums">
            {pending ? "…" : formatHours(summary.medianHoursSignupToKey)}
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">Median key → first call</dt>
          <dd className="mt-1 font-mono text-lg font-bold tabular-nums">
            {pending ? "…" : formatHours(summary.medianHoursKeyToFirstCall)}
          </dd>
        </div>
        <div className="border border-border bg-card p-4">
          <dt className="ui-label">Median signup → first call</dt>
          <dd className="mt-1 font-mono text-lg font-bold tabular-nums">
            {pending ? "…" : formatHours(summary.medianHoursSignupToFirstCall)}
          </dd>
        </div>
      </dl>

      {funnel.blockedNoKey > 0 && (
        <p className="text-sm text-muted">
          {funnel.blockedNoKey.toLocaleString()} blocked signups without a key
          in this cohort.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="min-w-0 border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Keys created over time</h3>
          <p className="mt-1 text-xs text-muted">
            Daily keys created (stacked auto vs manual) and revoked.
          </p>
          <div className="relative mt-4 h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={filledCreated}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
                />
                <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="keysAutoCreated"
                  name="Auto-provisioned"
                  stackId="created"
                  fill={CHART_COLORS.fill}
                />
                <Bar
                  dataKey="keysManualCreated"
                  name="Manual"
                  stackId="created"
                  fill={CHART_COLORS.visitors}
                />
                <Line
                  type="monotone"
                  dataKey="keysRevoked"
                  name="Revoked"
                  stroke={CHART_COLORS.challenge}
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
            {loaded && filledCreated.every((d) => d.keysCreated === 0 && d.keysRevoked === 0) && (
              <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                No key activity in this window.
              </p>
            )}
          </div>
        </div>

        <div className="min-w-0 border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Activations over time</h3>
          <p className="mt-1 text-xs text-muted">
            Users making their first API call each day (UTC).
          </p>
          <div className="relative mt-4 h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={filledActivations}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
                />
                <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="count"
                  name="First API calls"
                  fill={CHART_COLORS.settled}
                  radius={[4, 4, 0, 0]}
                />
              </ComposedChart>
            </ResponsiveContainer>
            {loaded && filledActivations.every((d) => d.count === 0) && (
              <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                No activations in this window.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Signups vs keys vs activations</h3>
        <p className="mt-1 text-xs text-muted">
          Daily funnel velocity — new accounts, keys created, and first API
          calls (UTC).
        </p>
        <div className="relative mt-4 h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={funnelVelocity}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
              />
              <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="signups"
                name="Signups"
                stroke={CHART_COLORS.fill}
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="keysCreated"
                name="Keys created"
                stroke={CHART_COLORS.visitors}
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="activations"
                name="First API calls"
                stroke={CHART_COLORS.settled}
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
          {loaded &&
            funnelVelocity.every(
              (d) =>
                d.signups === 0 && d.keysCreated === 0 && d.activations === 0,
            ) && (
              <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                No funnel activity in this window.
              </p>
            )}
        </div>
      </div>

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Usage by key type</h3>
        <p className="mt-1 text-xs text-muted">
          API calls and unique keys by secret vs publishable.
        </p>
        <div className="relative mt-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={usageByTypeChart} margin={{ left: 4, right: 8 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
              />
              <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 10 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar
                dataKey="calls"
                name="API calls"
                fill={CHART_COLORS.fill}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="keys"
                name="Unique keys"
                fill={CHART_COLORS.visitors}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
          {loaded && usageByTypeChart.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
              No API key usage in this window.
            </p>
          )}
        </div>
      </div>

      <GrowthRecentApiKeysTable
        rows={recent.rows}
        total={recent.total}
        limit={recent.limit}
        offset={recent.offset}
        onPageChange={onKeyPageChange}
        pending={pending}
        loaded={loaded}
      />

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Recent activations</h3>
        <p className="mt-1 text-xs text-muted">
          Users whose first API call occurred in this window.
        </p>
        <div className="relative mt-3 min-h-[120px]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="ui-label border-b border-border text-left">
                  <th className="px-2 py-2">First call</th>
                  <th className="px-2 py-2">User</th>
                  <th className="hidden px-2 py-2 md:table-cell">Signed up</th>
                  <th className="hidden px-2 py-2 lg:table-cell">First key</th>
                  <th className="px-2 py-2">Signup → call</th>
                  <th className="px-2 py-2">Operation</th>
                </tr>
              </thead>
              <tbody>
                {recentActivations.map((row) => (
                  <tr key={row.userId} className="border-b border-border/50">
                    <td className="px-2 py-2 font-mono text-xs tabular-nums whitespace-nowrap">
                      {new Date(row.firstCallAt).toLocaleString()}
                    </td>
                    <td
                      className="max-w-[160px] px-2 py-2 text-xs"
                      title={row.userEmail ?? row.userId}
                    >
                      {truncate(row.userEmail ?? row.userId)}
                    </td>
                    <td className="hidden px-2 py-2 font-mono text-xs tabular-nums md:table-cell">
                      {new Date(row.signupAt).toLocaleDateString()}
                    </td>
                    <td className="hidden px-2 py-2 font-mono text-xs tabular-nums lg:table-cell">
                      {row.firstKeyAt
                        ? new Date(row.firstKeyAt).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="px-2 py-2 font-mono text-xs tabular-nums">
                      {formatHours(row.hoursSignupToCall)}
                    </td>
                    <td className="px-2 py-2 font-mono text-xs">
                      {row.firstOperation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loaded && recentActivations.length === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
              No activations in this window.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
