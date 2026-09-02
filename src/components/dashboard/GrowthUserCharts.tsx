"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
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
import { GrowthApiCatalogTable, type CatalogMetricRow } from "@/components/dashboard/GrowthApiCatalogTable";
import { GrowthApiKeysPanel } from "@/components/dashboard/GrowthApiKeysPanel";
import { GrowthApiTimeSeries } from "@/components/dashboard/GrowthApiTimeSeries";
import { GrowthCommerceOverview } from "@/components/dashboard/GrowthCommerceOverview";
import { GrowthRecentVisitsTable } from "@/components/dashboard/GrowthRecentVisitsTable";
import { GrowthRenderJobs } from "@/components/dashboard/GrowthRenderJobs";
import { GrowthX402Panel } from "@/components/dashboard/GrowthX402Panel";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import {
  EMPTY_ACTIVATION_FUNNEL,
  EMPTY_API_KEYS_SUMMARY,
  EMPTY_RENDER_JOB_FAILURES,
  EMPTY_RENDER_JOBS,
  EMPTY_SUMMARY,
  EMPTY_VISIT_SUMMARY,
  EMPTY_X402_DISCOVERY,
  EMPTY_X402_SUMMARY,
  PLACEHOLDER_CATALOG_ROWS,
} from "@/lib/dashboard/growth-placeholders";
import { chartColors as CHART_COLORS } from "@/lib/chart-colors";

const RANGE_OPTIONS = [
  { days: 1, label: "Today" },
  { days: 30, label: "30 days" },
  { days: 0, label: "All time" },
] as const;

type Summary = {
  signups: number;
  uniqueActive: number;
  distinctActiveUsers: number;
  uniqueOperations: number;
  avgSignupsPerDay: number;
  periodDays: number;
};

type VisitSummary = {
  pageviews: number;
  uniqueVisitors: number;
  convertedVisitors: number;
  unconvertedVisitors: number;
  conversionPct: number;
};

type TimePoint = { date: string; count: number };
type VisitPoint = {
  date: string;
  pageviews: number;
  visitors: number;
  unconverted: number;
};
type NamedCount = { name: string; count: number };
type PathCount = { name: string; visitors: number; pageviews: number };
type ActivityCell = { day_of_week: number; hour: number; count: number };
type RecentVisitsPayload = {
  rows: Array<{
    id: string;
    createdAt: string;
    visitorId: string;
    userId: string | null;
    userEmail: string | null;
    path: string;
    referrer: string | null;
    referralCode: string | null;
    clientIp: string | null;
    country: string | null;
    region: string | null;
    city: string | null;
    deviceType: string | null;
    userAgent: string | null;
    converted: boolean;
  }>;
  total: number;
  limit: number;
  offset: number;
};

type GrowthPayload = {
  summary: Summary;
  visitSummary: VisitSummary;
  signups: TimePoint[];
  visits: VisitPoint[];
  unconvertedPaths: PathCount[];
  recentVisits?: RecentVisitsPayload;
  operations: NamedCount[];
  activity: ActivityCell[];
  catalogMetrics?: CatalogMetricRow[];
  x402?: {
    summary: {
      challenges: number;
      settled: number;
      failed: number;
      usdcMicro: number;
      conversionPct: number | null;
    };
    product: {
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
    discovery: { challenges: number; settled: number; failed: number };
  };
  callsOverTime?: Array<{
    date: string;
    operation: string;
    apiKeyCalls: number;
    x402Settled: number;
  }>;
  renderJobs?: Record<
    string,
    { pending: number; processing: number; completed: number; failed: number }
  >;
  renderJobFailures?: {
    recent: Array<{
      id: string;
      type: "screenshot" | "pdf";
      createdAt: string;
      target: string;
      error: string;
    }>;
    byError: Array<{
      error: string;
      count: number;
      screenshot: number;
      pdf: number;
    }>;
  };
  lifetimeByOperation?: Record<string, number>;
  apiKeys?: {
    summary: typeof EMPTY_API_KEYS_SUMMARY;
    funnel: typeof EMPTY_ACTIVATION_FUNNEL;
    createdOverTime: Array<{
      date: string;
      keysCreated: number;
      keysRevoked: number;
      keysAutoCreated: number;
      keysManualCreated: number;
    }>;
    activationsOverTime: Array<{ date: string; count: number }>;
    usageByKeyType: Array<{
      keyType: string;
      callCount: number;
      creditsSum: number;
      uniqueKeys: number;
      uniqueUsers: number;
    }>;
    recent?: {
      rows: Array<{
        id: string;
        createdAt: string;
        keyPrefix: string;
        keyType: string;
        name: string;
        userId: string;
        userEmail: string | null;
        lastUsedAt: string | null;
        revokedAt: string | null;
      }>;
      total: number;
      limit: number;
      offset: number;
    };
    recentActivations?: Array<{
      userId: string;
      userEmail: string | null;
      signupAt: string;
      firstKeyAt: string | null;
      firstCallAt: string;
      hoursSignupToCall: number;
      firstOperation: string;
    }>;
  };
};

type ApiKeysTablesPayload = {
  recent: {
    rows: Array<{
      id: string;
      createdAt: string;
      keyPrefix: string;
      keyType: string;
      name: string;
      userId: string;
      userEmail: string | null;
      lastUsedAt: string | null;
      revokedAt: string | null;
    }>;
    total: number;
    limit: number;
    offset: number;
  };
  recentActivations: Array<{
    userId: string;
    userEmail: string | null;
    signupAt: string;
    firstKeyAt: string | null;
    firstCallAt: string;
    hoursSignupToCall: number;
    firstOperation: string;
  }>;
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

function fillDateRange(
  points: TimePoint[],
  days: number,
): { date: string; count: number; label: string }[] {
  const byDate = new Map(points.map((p) => [p.date, p.count]));
  const { startUtcMs, endUtcMs } = utcDayBounds(
    days,
    points.map((p) => p.date),
  );

  const out: { date: string; count: number; label: string }[] = [];
  const cur = new Date(startUtcMs);
  while (cur.getTime() <= endUtcMs) {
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

function fillVisitSignupRange(
  visits: VisitPoint[],
  signups: TimePoint[],
  days: number,
): {
  date: string;
  label: string;
  visitors: number;
  signups: number;
  unconverted: number;
}[] {
  const visitByDate = new Map(visits.map((p) => [p.date, p]));
  const signupByDate = new Map(signups.map((p) => [p.date, p.count]));
  const { startUtcMs, endUtcMs } = utcDayBounds(days, [
    ...visits.map((p) => p.date),
    ...signups.map((p) => p.date),
  ]);

  const out: {
    date: string;
    label: string;
    visitors: number;
    signups: number;
    unconverted: number;
  }[] = [];
  const cur = new Date(startUtcMs);
  while (cur.getTime() <= endUtcMs) {
    const key = cur.toISOString().slice(0, 10);
    const d = cur.getUTCDate();
    const m = cur.getUTCMonth() + 1;
    const visit = visitByDate.get(key);
    out.push({
      date: key,
      label: `${m}/${d}`,
      visitors: visit?.visitors ?? 0,
      signups: signupByDate.get(key) ?? 0,
      unconverted: visit?.unconverted ?? 0,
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

  const [fetching, setFetching] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [visitSummary, setVisitSummary] = useState<VisitSummary | null>(null);
  const [timeSeries, setTimeSeries] = useState<TimePoint[]>([]);
  const [visits, setVisits] = useState<VisitPoint[]>([]);
  const [unconvertedPaths, setUnconvertedPaths] = useState<PathCount[]>([]);
  const [recentVisits, setRecentVisits] = useState<RecentVisitsPayload>({
    rows: [],
    total: 0,
    limit: 50,
    offset: 0,
  });
  const [visitOffset, setVisitOffset] = useState(0);
  const [keyOffset, setKeyOffset] = useState(0);
  const [operations, setOperations] = useState<NamedCount[]>([]);
  const [activity, setActivity] = useState<ActivityCell[]>([]);
  const [catalogMetrics, setCatalogMetrics] = useState<CatalogMetricRow[]>([]);
  const [x402, setX402] = useState<GrowthPayload["x402"] | null>(null);
  const [callsOverTime, setCallsOverTime] = useState<
    NonNullable<GrowthPayload["callsOverTime"]>
  >([]);
  const [renderJobs, setRenderJobs] = useState<
    NonNullable<GrowthPayload["renderJobs"]>
  >({});
  const [renderJobFailures, setRenderJobFailures] = useState<
    NonNullable<GrowthPayload["renderJobFailures"]>
  >(EMPTY_RENDER_JOB_FAILURES);
  const [lifetimeByOperation, setLifetimeByOperation] = useState<
    Record<string, number>
  >({});
  const [apiKeys, setApiKeys] = useState<GrowthPayload["apiKeys"] | null>(null);
  const [apiKeysTables, setApiKeysTables] = useState<ApiKeysTablesPayload>({
    recent: {
      rows: [],
      total: 0,
      limit: 50,
      offset: 0,
    },
    recentActivations: [],
  });
  const [tablesFetching, setTablesFetching] = useState(false);
  const [heatTooltip, setHeatTooltip] = useState<{
    row: number;
    hour: number;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  const loadTables = useCallback(
    async (days: number, nextVisitOffset = 0, nextKeyOffset = 0) => {
      setTablesFetching(true);
      try {
        const [visitsData, apiKeysData] = await Promise.all([
          fetchJson<RecentVisitsPayload>(
            `/api/admin/growth/visits?days=${days}&visitOffset=${nextVisitOffset}`,
          ),
          fetchJson<ApiKeysTablesPayload>(
            `/api/admin/growth/api-keys?days=${days}&keyOffset=${nextKeyOffset}`,
          ),
        ]);
        setRecentVisits(visitsData);
        setVisitOffset(nextVisitOffset);
        setApiKeysTables(apiKeysData);
        setKeyOffset(nextKeyOffset);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Failed to load growth table data",
        );
      } finally {
        setTablesFetching(false);
      }
    },
    [],
  );

  const load = useCallback(
    async (days: number, nextVisitOffset = 0, nextKeyOffset = 0) => {
      setFetching(true);
      setError(null);
      try {
        const data = await fetchJson<GrowthPayload>(
          `/api/admin/growth?days=${days}`,
        );
        setSummary(data.summary);
        setVisitSummary(
          data.visitSummary ?? {
            pageviews: 0,
            uniqueVisitors: 0,
            convertedVisitors: 0,
            unconvertedVisitors: 0,
            conversionPct: 0,
          },
        );
        setTimeSeries(data.signups);
        setVisits(data.visits ?? []);
        setUnconvertedPaths(data.unconvertedPaths ?? []);
        setOperations(data.operations);
        setActivity(data.activity);
        setCatalogMetrics(data.catalogMetrics ?? []);
        setX402(data.x402 ?? null);
        setCallsOverTime(data.callsOverTime ?? []);
        setRenderJobs(data.renderJobs ?? {});
        setRenderJobFailures(data.renderJobFailures ?? EMPTY_RENDER_JOB_FAILURES);
        setLifetimeByOperation(data.lifetimeByOperation ?? {});
        setApiKeys(data.apiKeys ?? null);
        setLoaded(true);
        await loadTables(days, nextVisitOffset, nextKeyOffset);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load growth metrics");
      } finally {
        setFetching(false);
      }
    },
    [loadTables],
  );

  const loadTablesOnly = useCallback(
    (days: number, nextVisitOffset: number, nextKeyOffset: number) => {
      void loadTables(days, nextVisitOffset, nextKeyOffset);
    },
    [loadTables],
  );

  useEffect(() => {
    void load(rangeRef.current);
  }, [load]);

  const filledTimeSeries = useMemo(
    () => fillDateRange(timeSeries, range),
    [timeSeries, range],
  );
  const filledVisitSignup = useMemo(
    () => fillVisitSignupRange(visits, timeSeries, range),
    [visits, timeSeries, range],
  );
  const timeSeriesXTicks = useMemo(
    () => buildTimeSeriesXTicks(filledTimeSeries),
    [filledTimeSeries],
  );
  const visitSignupXTicks = useMemo(
    () => buildTimeSeriesXTicks(filledVisitSignup),
    [filledVisitSignup],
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

  const pending = !loaded;
  const effectiveSummary = summary ?? EMPTY_SUMMARY;
  const effectiveVisitSummary = visitSummary ?? EMPTY_VISIT_SUMMARY;
  const effectiveCatalog =
    catalogMetrics.length > 0 ? catalogMetrics : PLACEHOLDER_CATALOG_ROWS;
  const effectiveX402Summary = x402?.summary ?? EMPTY_X402_SUMMARY;
  const effectiveX402Product = x402?.product ?? effectiveX402Summary;
  const effectiveX402Discovery = x402?.discovery ?? EMPTY_X402_DISCOVERY;
  const effectiveRenderJobs =
    Object.keys(renderJobs).length > 0 ? renderJobs : EMPTY_RENDER_JOBS;
  const effectiveApiKeysSummary = apiKeys?.summary ?? EMPTY_API_KEYS_SUMMARY;
  const effectiveActivationFunnel = apiKeys?.funnel ?? EMPTY_ACTIVATION_FUNNEL;

  const operationLabels = useMemo(() => {
    const labels: Record<string, string> = { discovery: "API discovery" };
    for (const row of effectiveCatalog) {
      labels[row.operation] = row.label;
    }
    return labels;
  }, [effectiveCatalog]);

  const tooltipStyle = {
    backgroundColor: CHART_COLORS.tooltipBg,
    border: `1px solid ${CHART_COLORS.grid}`,
    borderRadius: 0,
    fontSize: "0.875rem",
  };

  return (
    <div
      className={`mt-12 space-y-8${fetching && loaded ? " opacity-90" : ""}`}
      aria-busy={fetching}
    >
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
                setVisitOffset(0);
                setKeyOffset(0);
                void load(opt.days, 0, 0);
              }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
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

      <GrowthCommerceOverview
        catalogMetrics={effectiveCatalog}
        x402Summary={effectiveX402Product}
        discoveryChallenges={effectiveX402Discovery.challenges}
        lifetimeByOperation={lifetimeByOperation}
        distinctActiveUsers={effectiveSummary.distinctActiveUsers}
        pending={pending}
      />
      <GrowthApiKeysPanel
        summary={effectiveApiKeysSummary}
        funnel={effectiveActivationFunnel}
        createdOverTime={apiKeys?.createdOverTime ?? []}
        activationsOverTime={apiKeys?.activationsOverTime ?? []}
        signups={timeSeries}
        usageByKeyType={apiKeys?.usageByKeyType ?? []}
        recent={apiKeysTables.recent}
        recentActivations={apiKeysTables.recentActivations}
        days={range}
        onKeyPageChange={(nextOffset) => {
          loadTablesOnly(range, visitOffset, nextOffset);
        }}
        pending={pending || tablesFetching}
        loaded={loaded}
      />
      <GrowthApiCatalogTable rows={effectiveCatalog} pending={pending} />
      <GrowthX402Panel
        product={effectiveX402Product}
        byOperation={x402?.byOperation ?? []}
        overTime={x402?.overTime ?? []}
        overTimeDiscovery={x402?.overTimeDiscovery ?? []}
        recent={x402?.recent ?? []}
        recentFailures={x402?.recentFailures ?? []}
        discovery={effectiveX402Discovery}
        operationLabels={operationLabels}
        pending={pending}
        loaded={loaded}
      />
      <GrowthApiTimeSeries
        callsOverTime={callsOverTime}
        operations={operations}
        operationLabels={operationLabels}
        loaded={loaded}
      />
      <GrowthRenderJobs
        renderJobs={effectiveRenderJobs}
        failures={renderJobFailures}
        pending={pending}
        loaded={loaded}
      />

      <section>
        <h2 className="font-semibold tracking-tight">Site visits</h2>
        <p className="mt-1 text-sm text-muted">
          Anonymous page views vs signups for the selected UTC window.
          Dashboard and API traffic are excluded.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="border border-border bg-card p-4">
            <dt className="ui-label">Unique visitors</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
              <AnimatedNumber
                value={effectiveVisitSummary.uniqueVisitors}
                pending={pending}
              />
            </dd>
          </div>
          <div className="border border-border bg-card p-4">
            <dt className="ui-label">Pageviews</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
              <AnimatedNumber
                value={effectiveVisitSummary.pageviews}
                pending={pending}
              />
            </dd>
          </div>
          <div className="border border-border bg-card p-4">
            <dt className="ui-label">Did not sign up</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
              <AnimatedNumber
                value={effectiveVisitSummary.unconvertedVisitors}
                pending={pending}
              />
            </dd>
            <dd className="mt-0.5 text-[10px] text-muted">
              Visitors in this window with no matching account
            </dd>
          </div>
          <div className="border border-border bg-card p-4">
            <dt className="ui-label">Visit → signup</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
              <AnimatedNumber
                value={effectiveVisitSummary.conversionPct}
                format={(n) => `${n.toLocaleString()}%`}
                pending={pending}
              />
            </dd>
            <dd className="mt-0.5 text-[10px] text-muted">
              <AnimatedNumber
                value={effectiveVisitSummary.convertedVisitors}
                pending={pending}
              />{" "}
              converted
            </dd>
          </div>
        </dl>
      </section>

          <div className="grid gap-8 lg:grid-cols-2">
            <section className="min-w-0 border border-border bg-card p-4">
              <h2 className="font-semibold tracking-tight">Visits vs signups</h2>
              <p className="mt-1 text-sm text-muted">
                Daily unique visitors and new accounts (UTC).
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: CHART_COLORS.visitors }}
                  />
                  Visitors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: CHART_COLORS.fill }}
                  />
                  Signups
                </span>
              </div>
              <div className="mt-4 h-[280px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={filledVisitSignup}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="visitAreaFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={CHART_COLORS.visitors}
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="100%"
                          stopColor={CHART_COLORS.visitors}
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
                      ticks={visitSignupXTicks}
                      tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
                    />
                    <YAxis
                      tick={{ fill: CHART_COLORS.axis, fontSize: 11 }}
                      allowDecimals={false}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => {
                        const v = value as number | string | undefined;
                        const text =
                          typeof v === "number"
                            ? v.toLocaleString()
                            : v != null
                              ? String(v)
                              : "-";
                        const label =
                          name === "visitors"
                            ? "Visitors"
                            : name === "signups"
                              ? "Signups"
                              : name === "unconverted"
                                ? "Did not sign up"
                                : String(name ?? "");
                        return [text, label];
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
                      dataKey="visitors"
                      name="visitors"
                      stroke={CHART_COLORS.visitors}
                      fill="url(#visitAreaFill)"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="signups"
                      name="signups"
                      stroke={CHART_COLORS.fill}
                      strokeWidth={2}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="min-w-0 border border-border bg-card p-4">
              <h2 className="font-semibold tracking-tight">
                Pages without signup
              </h2>
              <p className="mt-1 text-sm text-muted">
                Paths visited by people who still have no account.
              </p>
              <div className="relative mt-4 h-[min(480px,70vh)] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={unconvertedPaths}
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
                      width={140}
                      tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
                      tickFormatter={(v: string) =>
                        v.length > 22 ? `${v.slice(0, 20)}…` : v
                      }
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => {
                        const v = value as number | string | undefined;
                        const text =
                          typeof v === "number"
                            ? v.toLocaleString()
                            : v != null
                              ? String(v)
                              : "-";
                        return [
                          text,
                          name === "visitors" ? "Visitors" : "Pageviews",
                        ];
                      }}
                    />
                    <Bar
                      dataKey="visitors"
                      name="visitors"
                      fill={CHART_COLORS.fill}
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
                {loaded && unconvertedPaths.length === 0 && (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                    No data in this window.
                  </p>
                )}
              </div>
            </section>
          </div>

          <GrowthRecentVisitsTable
            rows={recentVisits.rows}
            total={recentVisits.total}
            limit={recentVisits.limit}
            offset={visitOffset}
            pending={fetching || tablesFetching}
            loaded={loaded}
            onPageChange={(nextOffset) => {
              loadTablesOnly(range, nextOffset, keyOffset);
            }}
          />

          <section>
            <h2 className="font-semibold tracking-tight">User metrics</h2>
            <p className="mt-1 text-sm text-muted">
              Signups and API activity for the selected UTC window.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <div className="border border-border bg-card p-4">
                <dt className="ui-label">New signups</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  <AnimatedNumber
                    value={effectiveSummary.signups}
                    pending={pending}
                  />
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="ui-label">Keys created</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  <AnimatedNumber
                    value={effectiveApiKeysSummary.keysCreated}
                    pending={pending}
                  />
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="ui-label">Activation rate</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  <AnimatedNumber
                    value={effectiveActivationFunnel.signupToCallPct}
                    format={(n) => `${n}%`}
                    pending={pending}
                  />
                </dd>
                <dd className="mt-0.5 text-[10px] text-muted">
                  Signup → first API call
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="ui-label">Unique active</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  <AnimatedNumber
                    value={effectiveSummary.uniqueActive}
                    pending={pending}
                  />
                </dd>
                <dd className="mt-0.5 text-[10px] text-muted">
                  Distinct users with an API call (UTC window)
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="ui-label">Unique operations</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  <AnimatedNumber
                    value={effectiveSummary.uniqueOperations}
                    pending={pending}
                  />
                </dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="ui-label">Avg signups / day</dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
                  <AnimatedNumber
                    value={effectiveSummary.avgSignupsPerDay}
                    pending={pending}
                  />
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
                              : "-";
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
              <div className="relative mt-4 h-[min(480px,70vh)] w-full min-w-0">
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
                {loaded && operations.length === 0 && (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                    No data in this window.
                  </p>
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
                            title={`${ROW_LABELS[ri]} ${hi}:00 - ${count} calls`}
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
    </div>
  );
}
