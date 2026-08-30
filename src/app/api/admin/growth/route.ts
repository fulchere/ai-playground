import { NextResponse } from "next/server";
import { API_CATALOG } from "@/lib/api/catalog";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

type SummaryRow = {
  signups: number;
  unique_active: number;
  unique_operations: number;
  avg_signups_per_day: number;
  period_days: number;
};

type VisitSummaryRow = {
  pageviews: number;
  unique_visitors: number;
  converted_visitors: number;
  unconverted_visitors: number;
  conversion_pct: number;
};

type SignupRow = {
  signup_date: string;
  signup_count: number;
};

type VisitRow = {
  visit_date: string;
  pageviews: number;
  unique_visitors: number;
  unconverted_visitors: number;
};

type PathRow = {
  path: string;
  visitor_count: number;
  pageviews: number;
};

type OperationRow = {
  operation_name: string;
  operation_count: number;
};

type HeatmapRow = {
  day_of_week: number;
  hour: number;
  event_count: number;
};

type ApiKeyMetricRow = {
  operation_name: string;
  call_count: number;
  credits_sum: number;
  unique_users: number;
};

type X402SummaryRow = {
  challenges: number;
  settled: number;
  failed: number;
  usdc_micro_sum: number;
};

type X402OpRow = {
  operation_name: string;
  challenges: number;
  settled: number;
  failed: number;
  usdc_micro_sum: number;
};

type X402OverTimeRow = {
  event_date: string;
  challenges: number;
  settled: number;
  failed: number;
  usdc_micro_sum: number;
};

type CallsOverTimeRow = {
  event_date: string;
  operation_name: string;
  api_key_calls: number;
  x402_settled: number;
};

type X402RecentRow = {
  id: string;
  created_at: string;
  operation_name: string;
  route_path: string;
  amount_usdc_micro: number;
  network: string;
  http_status: number;
};

type X402RecentFailureRow = {
  id: string;
  created_at: string;
  operation_name: string;
  route_path: string;
  http_status: number;
  error_message: string | null;
};

type X402Summary = {
  challenges: number;
  settled: number;
  failed: number;
  usdcMicro: number;
  conversionPct: number | null;
};

function toX402Summary(row: X402SummaryRow | undefined | null): X402Summary {
  if (!row) {
    return {
      challenges: 0,
      settled: 0,
      failed: 0,
      usdcMicro: 0,
      conversionPct: null,
    };
  }
  const challenges = Number(row.challenges);
  const settled = Number(row.settled);
  return {
    challenges,
    settled,
    failed: Number(row.failed),
    usdcMicro: Number(row.usdc_micro_sum),
    conversionPct:
      challenges > 0 ? Math.round((settled / challenges) * 1000) / 10 : null,
  };
}

function subtractDiscoverySummary(
  total: X402Summary,
  discovery: { challenges: number; settled: number; failed: number },
): X402Summary {
  const challenges = Math.max(0, total.challenges - discovery.challenges);
  const settled = Math.max(0, total.settled - discovery.settled);
  const failed = Math.max(0, total.failed - discovery.failed);
  return {
    challenges,
    settled,
    failed,
    usdcMicro: total.usdcMicro,
    conversionPct:
      challenges > 0 ? Math.round((settled / challenges) * 1000) / 10 : null,
  };
}

function mapX402OverTime(rows: X402OverTimeRow[]) {
  return rows.map((r) => ({
    date: String(r.event_date).slice(0, 10),
    challenges: Number(r.challenges),
    settled: Number(r.settled),
    failed: Number(r.failed),
    usdcMicro: Number(r.usdc_micro_sum),
  }));
}

type RenderJobRow = {
  job_type: string;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
};

type RenderJobFailureRow = {
  id: string;
  type: string;
  created_at: string;
  error: string;
  target: string;
};

type RenderJobErrorBreakdownRow = {
  error: string;
  job_count: number;
  screenshot_count: number;
  pdf_count: number;
};

type RecentVisitRow = {
  id: number;
  created_at: string;
  visitor_id: string;
  user_id: string | null;
  user_email: string | null;
  path: string;
  referrer: string | null;
  referral_code: string | null;
  client_ip: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  device_type: string | null;
  user_agent: string | null;
  converted: boolean;
};

const VISIT_PAGE_SIZE = 50;

/** Parse days query: 1–365, or 0 for all time. Default 30. */
function parseGrowthDays(searchParams: URLSearchParams): number {
  const raw = searchParams.get("days");
  if (raw === null || raw === "") return 30;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0) return 30;
  if (n === 0) return 0;
  return Math.min(365, Math.max(1, n));
}

export async function GET(request: Request) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const days = parseGrowthDays(searchParams);
  const limitRaw = Number.parseInt(searchParams.get("limit") ?? "15", 10);
  const limit = Number.isFinite(limitRaw)
    ? Math.min(50, Math.max(1, limitRaw))
    : 15;
  const visitOffsetRaw = Number.parseInt(
    searchParams.get("visitOffset") ?? "0",
    10,
  );
  const visitOffset = Number.isFinite(visitOffsetRaw)
    ? Math.max(0, visitOffsetRaw)
    : 0;

  const service = createServiceClient();

  const [
    summaryRes,
    signupsRes,
    operationsRes,
    activityRes,
    visitSummaryRes,
    visitsRes,
    pathsRes,
    apiKeyMetricsRes,
    x402SummaryRes,
    x402ByOpRes,
    x402OverTimeRes,
    x402OverTimeProductRes,
    x402OverTimeDiscoveryRes,
    callsOverTimeRes,
    x402RecentRes,
    x402RecentFailuresRes,
    renderJobsRes,
    renderJobFailuresRes,
    renderJobErrorBreakdownRes,
    publicStatsRes,
    recentVisitsRes,
    recentVisitsCountRes,
  ] = await Promise.all([
    service.rpc("growth_user_summary", { p_days: days }),
    service.rpc("growth_signups_over_time", { p_days: days }),
    service.rpc("growth_top_operations", {
      p_days: days,
      p_limit: limit,
    }),
    service.rpc("growth_usage_heatmap", { p_days: days }),
    service.rpc("growth_visit_summary", { p_days: days }),
    service.rpc("growth_visits_over_time", { p_days: days }),
    service.rpc("growth_unconverted_paths", {
      p_days: days,
      p_limit: limit,
    }),
    service.rpc("growth_api_key_metrics", { p_days: days }),
    service.rpc("growth_x402_summary", { p_days: days }),
    service.rpc("growth_x402_by_operation", { p_days: days }),
    service.rpc("growth_x402_over_time", { p_days: days }),
    service.rpc("growth_x402_over_time_product", { p_days: days }),
    service.rpc("growth_x402_over_time_discovery", { p_days: days }),
    service.rpc("growth_api_calls_over_time", { p_days: days }),
    service.rpc("growth_x402_recent", { p_limit: 25 }),
    service.rpc("growth_x402_recent_failures", { p_limit: 15 }),
    service.rpc("growth_render_jobs_summary", { p_days: days }),
    service.rpc("growth_render_jobs_recent_failures", {
      p_days: days,
      p_limit: 50,
    }),
    service.rpc("growth_render_jobs_error_breakdown", { p_days: days }),
    service.from("public_stats").select("by_operation").eq("id", 1).single(),
    service.rpc("growth_recent_visits", {
      p_days: days,
      p_limit: VISIT_PAGE_SIZE,
      p_offset: visitOffset,
    }),
    service.rpc("growth_recent_visits_count", { p_days: days }),
  ]);

  if (
    summaryRes.error ||
    signupsRes.error ||
    operationsRes.error ||
    activityRes.error
  ) {
    console.error("[admin/growth]", {
      summary: summaryRes.error?.message,
      signups: signupsRes.error?.message,
      operations: operationsRes.error?.message,
      activity: activityRes.error?.message,
    });
    return NextResponse.json(
      { error: "Failed to load growth metrics" },
      { status: 500 },
    );
  }

  if (visitSummaryRes.error || visitsRes.error || pathsRes.error) {
    console.error("[admin/growth] visits", {
      visitSummary: visitSummaryRes.error?.message,
      visits: visitsRes.error?.message,
      paths: pathsRes.error?.message,
      recentVisits: recentVisitsRes.error?.message,
      recentVisitsCount: recentVisitsCountRes.error?.message,
    });
  }

  if (
    apiKeyMetricsRes.error ||
    x402SummaryRes.error ||
    x402ByOpRes.error
  ) {
    console.error("[admin/growth] commerce", {
      apiKey: apiKeyMetricsRes.error?.message,
      x402Summary: x402SummaryRes.error?.message,
      x402ByOp: x402ByOpRes.error?.message,
    });
  }

  if (renderJobsRes.error || renderJobFailuresRes.error || renderJobErrorBreakdownRes.error) {
    console.error("[admin/growth] render jobs", {
      summary: renderJobsRes.error?.message,
      failures: renderJobFailuresRes.error?.message,
      errorBreakdown: renderJobErrorBreakdownRes.error?.message,
    });
  }

  const summaryRow = Array.isArray(summaryRes.data)
    ? (summaryRes.data[0] as SummaryRow | undefined)
    : null;

  const visitSummaryRow = Array.isArray(visitSummaryRes.data)
    ? (visitSummaryRes.data[0] as VisitSummaryRow | undefined)
    : null;

  const signupRows = (signupsRes.data ?? []) as SignupRow[];
  const visitRows = (visitsRes.data ?? []) as VisitRow[];
  const pathRows = (pathsRes.data ?? []) as PathRow[];
  const operationRows = (operationsRes.data ?? []) as OperationRow[];
  const activityRows = (activityRes.data ?? []) as HeatmapRow[];

  const apiKeyRows = (apiKeyMetricsRes.data ?? []) as ApiKeyMetricRow[];
  const x402SummaryRow = Array.isArray(x402SummaryRes.data)
    ? (x402SummaryRes.data[0] as X402SummaryRow | undefined)
    : null;
  const x402OpRows = (x402ByOpRes.data ?? []) as X402OpRow[];
  const x402OverTimeRows = (x402OverTimeRes.data ?? []) as X402OverTimeRow[];
  const x402OverTimeProductRows = (x402OverTimeProductRes.data ??
    []) as X402OverTimeRow[];
  const x402OverTimeDiscoveryRows = (x402OverTimeDiscoveryRes.data ??
    []) as X402OverTimeRow[];
  const callsOverTimeRows = (callsOverTimeRes.data ?? []) as CallsOverTimeRow[];
  const x402RecentRows = (x402RecentRes.data ?? []) as X402RecentRow[];
  const x402RecentFailureRows = (x402RecentFailuresRes.data ??
    []) as X402RecentFailureRow[];
  const renderJobRows = (renderJobsRes.data ?? []) as RenderJobRow[];
  const renderJobFailureRows = (renderJobFailuresRes.data ??
    []) as RenderJobFailureRow[];
  const renderJobErrorBreakdownRows = (renderJobErrorBreakdownRes.data ??
    []) as RenderJobErrorBreakdownRow[];
  const recentVisitRows = (recentVisitsRes.data ?? []) as RecentVisitRow[];
  const recentVisitsTotal = Number(recentVisitsCountRes.data ?? 0);

  const lifetimeByOperation =
    (publicStatsRes.data?.by_operation as Record<string, number>) ?? {};

  const apiKeyByOp = new Map(
    apiKeyRows.map((r) => [r.operation_name, r]),
  );
  const x402ByOp = new Map(x402OpRows.map((r) => [r.operation_name, r]));

  const catalogMetrics = API_CATALOG.map((entry) => {
    const apiKey = apiKeyByOp.get(entry.operation);
    const x402 = x402ByOp.get(entry.operation);
    const challenges = Number(x402?.challenges ?? 0);
    const settled = Number(x402?.settled ?? 0);
    return {
      ...entry,
      apiKeyCalls: Number(apiKey?.call_count ?? 0),
      creditsUsed: Number(apiKey?.credits_sum ?? 0),
      uniqueUsers: Number(apiKey?.unique_users ?? 0),
      x402Challenges: challenges,
      x402Settled: settled,
      x402Failed: Number(x402?.failed ?? 0),
      x402UsdcMicro: Number(x402?.usdc_micro_sum ?? 0),
      conversionPct:
        challenges > 0 ? Math.round((settled / challenges) * 1000) / 10 : null,
      lifetimeCalls: Number(lifetimeByOperation[entry.operation] ?? 0),
    };
  });

  const discoveryX402 = x402ByOp.get("discovery");
  const discoveryMetrics = discoveryX402
    ? {
        challenges: Number(discoveryX402.challenges),
        settled: Number(discoveryX402.settled),
        failed: Number(discoveryX402.failed),
      }
    : { challenges: 0, settled: 0, failed: 0 };

  const x402TotalSummary = toX402Summary(x402SummaryRow);
  const x402ProductSummary = subtractDiscoverySummary(
    x402TotalSummary,
    discoveryMetrics,
  );

  const x402OverTimeAll = mapX402OverTime(x402OverTimeRows);
  const x402OverTimeProduct =
    x402OverTimeProductRows.length > 0
      ? mapX402OverTime(x402OverTimeProductRows)
      : x402OverTimeAll.map((row) => {
          const discoveryRow = mapX402OverTime(x402OverTimeDiscoveryRows).find(
            (d) => d.date === row.date,
          );
          return {
            ...row,
            challenges: Math.max(
              0,
              row.challenges - (discoveryRow?.challenges ?? 0),
            ),
            failed: Math.max(0, row.failed - (discoveryRow?.failed ?? 0)),
          };
        });
  const x402OverTimeDiscovery = mapX402OverTime(x402OverTimeDiscoveryRows);

  const renderJobs: Record<
    string,
    { pending: number; processing: number; completed: number; failed: number }
  > = {};
  for (const row of renderJobRows) {
    renderJobs[row.job_type] = {
      pending: Number(row.pending),
      processing: Number(row.processing),
      completed: Number(row.completed),
      failed: Number(row.failed),
    };
  }

  return NextResponse.json({
    summary: summaryRow
      ? {
          signups: Number(summaryRow.signups),
          uniqueActive: Number(summaryRow.unique_active),
          uniqueOperations: Number(summaryRow.unique_operations),
          avgSignupsPerDay: Number(summaryRow.avg_signups_per_day),
          periodDays: Number(summaryRow.period_days),
        }
      : {
          signups: 0,
          uniqueActive: 0,
          uniqueOperations: 0,
          avgSignupsPerDay: 0,
          periodDays: days,
        },
    visitSummary: visitSummaryRow
      ? {
          pageviews: Number(visitSummaryRow.pageviews),
          uniqueVisitors: Number(visitSummaryRow.unique_visitors),
          convertedVisitors: Number(visitSummaryRow.converted_visitors),
          unconvertedVisitors: Number(visitSummaryRow.unconverted_visitors),
          conversionPct: Number(visitSummaryRow.conversion_pct),
        }
      : {
          pageviews: 0,
          uniqueVisitors: 0,
          convertedVisitors: 0,
          unconvertedVisitors: 0,
          conversionPct: 0,
        },
    signups: signupRows.map((r) => ({
      date: String(r.signup_date).slice(0, 10),
      count: Number(r.signup_count),
    })),
    visits: visitRows.map((r) => ({
      date: String(r.visit_date).slice(0, 10),
      pageviews: Number(r.pageviews),
      visitors: Number(r.unique_visitors),
      unconverted: Number(r.unconverted_visitors),
    })),
    unconvertedPaths: pathRows.map((r) => ({
      name: r.path,
      visitors: Number(r.visitor_count),
      pageviews: Number(r.pageviews),
    })),
    recentVisits: {
      rows: recentVisitRows.map((r) => ({
        id: String(r.id),
        createdAt: r.created_at,
        visitorId: r.visitor_id,
        userId: r.user_id,
        userEmail: r.user_email,
        path: r.path,
        referrer: r.referrer,
        referralCode: r.referral_code,
        clientIp: r.client_ip,
        country: r.country,
        region: r.region,
        city: r.city,
        deviceType: r.device_type,
        userAgent: r.user_agent,
        converted: Boolean(r.converted),
      })),
      total: recentVisitsTotal,
      limit: VISIT_PAGE_SIZE,
      offset: visitOffset,
    },
    operations: operationRows.map((r) => ({
      name: r.operation_name,
      count: Number(r.operation_count),
    })),
    activity: activityRows.map((r) => ({
      day_of_week: Number(r.day_of_week),
      hour: Number(r.hour),
      count: Number(r.event_count),
    })),
    catalog: API_CATALOG,
    catalogMetrics,
    apiKeyMetrics: apiKeyRows.map((r) => ({
      operation: r.operation_name,
      calls: Number(r.call_count),
      credits: Number(r.credits_sum),
      uniqueUsers: Number(r.unique_users),
    })),
    x402: {
      summary: x402TotalSummary,
      product: x402ProductSummary,
      byOperation: x402OpRows
        .filter((r) => r.operation_name !== "discovery")
        .map((r) => ({
          operation: r.operation_name,
          challenges: Number(r.challenges),
          settled: Number(r.settled),
          failed: Number(r.failed),
          usdcMicro: Number(r.usdc_micro_sum),
        })),
      overTime: x402OverTimeProduct,
      overTimeDiscovery: x402OverTimeDiscovery,
      recent: x402RecentRows.map((r) => ({
        id: r.id,
        createdAt: r.created_at,
        operation: r.operation_name,
        routePath: r.route_path,
        usdcMicro: Number(r.amount_usdc_micro),
        network: r.network,
        httpStatus: Number(r.http_status),
      })),
      recentFailures: x402RecentFailureRows.map((r) => ({
        id: r.id,
        createdAt: r.created_at,
        operation: r.operation_name,
        routePath: r.route_path,
        httpStatus: Number(r.http_status),
        errorMessage: r.error_message,
      })),
      discovery: discoveryMetrics,
    },
    callsOverTime: callsOverTimeRows.map((r) => ({
      date: String(r.event_date).slice(0, 10),
      operation: r.operation_name,
      apiKeyCalls: Number(r.api_key_calls),
      x402Settled: Number(r.x402_settled),
    })),
    renderJobs,
    renderJobFailures: {
      recent: renderJobFailureRows.map((r) => ({
        id: r.id,
        type: r.type as "screenshot" | "pdf",
        createdAt: r.created_at,
        target: r.target,
        error: r.error,
      })),
      byError: renderJobErrorBreakdownRows.map((r) => ({
        error: r.error,
        count: Number(r.job_count),
        screenshot: Number(r.screenshot_count),
        pdf: Number(r.pdf_count),
      })),
    },
    lifetimeByOperation,
  });
}
