"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const RANGE_OPTIONS = [
  { days: 1, label: "Today" },
  { days: 30, label: "30 days" },
  { days: 0, label: "All time" },
] as const;

const CHART_COLORS = {
  axis: "#8a8a93",
  grid: "#242728",
  fill: "#f97316",
  tooltipBg: "#0d0d0d",
  heatLow: [13, 13, 13] as const,
  heatHigh: [249, 115, 22] as const,
};

type Summary = {
  signups: number;
  uniqueActive: number;
  uniqueOperations: number;
  avgSignupsPerDay: number;
  periodDays: number;
};

type TimePoint = { date: string; count: number };
type NamedCount = { name: string; count: number };
type ActivityCell = { day_of_week: number; hour: number; count: number };

type GrowthPayload = {
  summary: Summary;
  signups: TimePoint[];
  operations: NamedCount[];
  activity: ActivityCell[];
};

function fillDateRange(
  points: TimePoint[],
  days: number,
): { date: string; count: number; label: string }[] {
  const end = new Date();
  const byDate = new Map(points.map((p) => [p.date, p.count]));

  let startUtcMs: number;
  if (days === 0) {
    if (points.length === 0) {
      const cur = new Date(
        Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()),
      );
      const key = cur.toISOString().slice(0, 10);
      const d = cur.getUTCDate();
      const m = cur.getUTCMonth() + 1;
      return [{ date: key, count: 0, label: `${m}/${d}` }];
    }
    const minKey = points.reduce(
      (min, p) => (p.date < min ? p.date : min),
      points[0]!.date,
    );
    const parts = minKey.split("-").map(Number);
    const y = parts[0]!;
    const mo = parts[1]!;
    const da = parts[2]!;
    startUtcMs = Date.UTC(y, mo - 1, da);
  } else {
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    startUtcMs = Date.UTC(
      start.getUTCFullYear(),
      start.getUTCMonth(),
      start.getUTCDate(),
    );
  }

  const endUtc = Date.UTC(
    end.getUTCFullYear(),
    end.getUTCMonth(),
    end.getUTCDate(),
  );

  const out: { date: string; count: number; label: string }[] = [];
  const cur = new Date(startUtcMs);
  while (cur.getTime() <= endUtc) {
    const key = cur.toISOString().slice(0, 10);
    const d = cur.getUTCDate();
    const m = cur.getUTCMonth() + 1;
    out.push({
      date: key,
      count: byDate.get(key) ?? 0,
      label: `${m}/${d}`,
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

/** Evenly spaced x-axis labels so Recharts does not force an irregular last tick. */
function buildTimeSeriesXTicks(
  data: { label: string }[],
  targetTicks = 10,
): string[] {
  if (data.length === 0) return [];
  if (data.length <= targetTicks) return data.map((d) => d.label);

  const step = Math.max(1, Math.round((data.length - 1) / (targetTicks - 1)));
  const ticks: string[] = [];
  for (let i = 0; i < data.length; i += step) {
    ticks.push(data[i]!.label);
  }
  return ticks;
}

/** PostgreSQL DOW 0=Sun..6=Sat -> row 0=Mon .. 6=Sun */
function dowToRowMonFirst(dow: number): number {
  return dow === 0 ? 6 : dow - 1;
}

function interpolateHeat(t: number): string {
  const x = Math.max(0, Math.min(1, t));
  const tAdj = Math.pow(x, 0.55);
  const low = CHART_COLORS.heatLow;
  const high = CHART_COLORS.heatHigh;
  const r = Math.round(low[0] + (high[0] - low[0]) * tAdj);
  const g = Math.round(low[1] + (high[1] - low[1]) * tAdj);
  const b = Math.round(low[2] + (high[2] - low[2]) * tAdj);
  return `rgb(${r} ${g} ${b})`;
}

const ROW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      typeof err === "object" && err && "error" in err
        ? String((err as { error: string }).error)
        : res.statusText,
    );
  }
  return res.json() as Promise<T>;
}

export function GrowthUserCharts() {
  const [range, setRange] = useState<number>(30);
  const rangeRef = useRef(range);
  rangeRef.current = range;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [timeSeries, setTimeSeries] = useState<TimePoint[]>([]);
  const [operations, setOperations] = useState<NamedCount[]>([]);
  const [activity, setActivity] = useState<ActivityCell[]>([]);
  const [heatTooltip, setHeatTooltip] = useState<{
    row: number;
    hour: number;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  const load = useCallback(async (days: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchJson<GrowthPayload>(
        `/api/admin/growth?days=${days}`,
      );
      setSummary(data.summary);
      setTimeSeries(data.signups);
      setOperations(data.operations);
      setActivity(data.activity);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load growth metrics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(rangeRef.current);
  }, [load]);

  const filledTimeSeries = useMemo(
    () => fillDateRange(timeSeries, range),
    [timeSeries, range],
  );
  const timeSeriesXTicks = useMemo(
    () => buildTimeSeriesXTicks(filledTimeSeries),
    [filledTimeSeries],
  );

  const { matrix, maxActivity } = useMemo(() => {
    const m = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
    let max = 0;
    for (const cell of activity) {
      const row = dowToRowMonFirst(cell.day_of_week);
      const hour = cell.hour;
      if (row < 0 || row > 6 || hour < 0 || hour > 23) continue;
      m[row]![hour] = cell.count;
      if (cell.count > max) max = cell.count;
    }
    return { matrix: m, maxActivity: max };
  }, [activity]);

  const tooltipStyle = {
    backgroundColor: CHART_COLORS.tooltipBg,
    border: `1px solid ${CHART_COLORS.grid}`,
    borderRadius: 0,
    fontSize: "0.875rem",
  };

  return (
    <div className="mt-12 space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Range:</span>
        {RANGE_OPTIONS.map((opt) => {
          const active = range === opt.days;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => {
                setRange(opt.days);
                void load(opt.days);
              }}
              disabled={loading}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-50 ${
                active
                  ? "btn-primary"
                  : "border border-border bg-card text-muted hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      {loading && <p className="text-sm text-muted">Loading…</p>}

      {!loading && summary && (
        <>
          <section>
            <h2 className="font-semibold tracking-tight">User metrics</h2>
            <p className="mt-1 text-sm text-muted">
              Signups and API activity for the selected UTC window.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="border border-border bg-card p-4">
                <dt className="font-mono text-xs text-muted">New signups</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  {summary.signups.toLocaleString()}
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="font-mono text-xs text-muted">Unique active</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  {summary.uniqueActive.toLocaleString()}
                </dd>
                <dd className="mt-0.5 text-[10px] text-muted">
                  Distinct users with an API call (UTC window)
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="font-mono text-xs text-muted">Unique operations</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  {summary.uniqueOperations.toLocaleString()}
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="font-mono text-xs text-muted">Avg signups / day</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  {summary.avgSignupsPerDay.toLocaleString()}
                </dd>
              </div>
            </dl>
          </section>

          <div className="grid gap-8 lg:grid-cols-2">
            <section className="min-w-0 border border-border bg-card p-4">
              <h2 className="font-semibold tracking-tight">Signups over time</h2>
              <p className="mt-1 text-sm text-muted">
                Daily new profiles (UTC) for the selected range.
              </p>
              <div className="mt-4 h-[280px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={filledTimeSeries}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="signupAreaFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={CHART_COLORS.fill}
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="100%"
                          stopColor={CHART_COLORS.fill}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke={CHART_COLORS.grid}
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="label"
                      ticks={timeSeriesXTicks}
                      tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
                    />
                    <YAxis
                      tick={{ fill: CHART_COLORS.axis, fontSize: 11 }}
                      allowDecimals={false}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => {
                        const v = value as number | string | undefined;
                        const text =
                          typeof v === "number"
                            ? v.toLocaleString()
                            : v != null
                              ? String(v)
                              : "—";
                        return [text, "Signups"];
                      }}
                      labelFormatter={(_label, payload) => {
                        const row = payload?.[0]?.payload as
                          | { date?: string }
                          | undefined;
                        return row?.date ?? "";
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Signups"
                      stroke={CHART_COLORS.fill}
                      fill="url(#signupAreaFill)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="min-w-0 border border-border bg-card p-4">
              <h2 className="font-semibold tracking-tight">Top operations</h2>
              <p className="mt-1 text-sm text-muted">
                API calls by operation in the selected window.
              </p>
              <div className="mt-4 h-[min(480px,70vh)] w-full min-w-0">
                {operations.length === 0 ? (
                  <p className="text-sm text-muted">No data in this window.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={operations}
                      margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                    >
                      <CartesianGrid
                        stroke={CHART_COLORS.grid}
                        strokeDasharray="3 3"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fill: CHART_COLORS.axis, fontSize: 11 }}
                        allowDecimals={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={120}
                        tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
                        tickFormatter={(v: string) =>
                          v.length > 18 ? `${v.slice(0, 16)}…` : v
                        }
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar
                        dataKey="count"
                        name="Calls"
                        fill={CHART_COLORS.fill}
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </section>
          </div>

          <section className="border border-border bg-card p-4">
            <h2 className="font-semibold tracking-tight">API activity heat map</h2>
            <p className="mt-1 text-sm text-muted">
              Usage events by day of week and hour (UTC). Darker = more calls.
            </p>
            <div
              className="relative mt-4 overflow-x-auto"
              onMouseLeave={() => setHeatTooltip(null)}
            >
              <div className="inline-block min-w-[640px]">
                <div className="mb-1 flex">
                  <div className="w-10 shrink-0" />
                  <div className="grid flex-1 grid-cols-[repeat(24,minmax(0,1fr))] gap-px">
                    {Array.from({ length: 24 }, (_, h) => (
                      <div
                        key={h}
                        className="text-center text-[9px] tabular-nums text-muted"
                      >
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
                {matrix.map((row, ri) => (
                  <div key={ri} className="mb-px flex items-stretch">
                    <div className="flex w-10 shrink-0 items-center text-[10px] text-muted">
                      {ROW_LABELS[ri]}
                    </div>
                    <div className="grid flex-1 grid-cols-[repeat(24,minmax(0,1fr))] gap-px">
                      {row.map((count, hi) => {
                        const t = maxActivity > 0 ? count / maxActivity : 0;
                        return (
                          <div
                            key={hi}
                            className="aspect-square min-h-[14px] border border-border"
                            style={{ backgroundColor: interpolateHeat(t) }}
                            title={`${ROW_LABELS[ri]} ${hi}:00 — ${count} calls`}
                            onMouseEnter={(e) =>
                              setHeatTooltip({
                                row: ri,
                                hour: hi,
                                count,
                                x: e.clientX,
                                y: e.clientY,
                              })
                            }
                            onMouseMove={(e) =>
                              setHeatTooltip((prev) =>
                                prev
                                  ? { ...prev, x: e.clientX, y: e.clientY }
                                  : null,
                              )
                            }
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {heatTooltip && (
                <div
                  className="pointer-events-none fixed z-50 border border-border bg-card px-3 py-2 text-xs"
                  style={{
                    left: heatTooltip.x + 12,
                    top: heatTooltip.y + 12,
                  }}
                >
                  <div className="font-medium text-foreground">
                    {ROW_LABELS[heatTooltip.row]} {heatTooltip.hour}:00 UTC
                  </div>
                  <div className="text-muted">
                    {heatTooltip.count.toLocaleString()} calls
                  </div>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
