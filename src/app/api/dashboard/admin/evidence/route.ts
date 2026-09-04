import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import { EVIDENCE_PLANS } from "@/lib/evidence/plans";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
  );
  return sorted[idx] ?? null;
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
  const days = Math.min(
    90,
    Math.max(1, Number(searchParams.get("days") ?? "30") || 30),
  );
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const supabase = createServiceClient();

  const { data: packs, error: packsError } = await supabase
    .from("evidence_packs")
    .select(
      "id, user_id, status, credits_charged, error, created_at, completed_at, url",
    )
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(2000);

  if (packsError) {
    return NextResponse.json({ error: packsError.message }, { status: 500 });
  }

  const rows = packs ?? [];
  let completed = 0;
  let failed = 0;
  let pending = 0;
  let allowance = 0;
  let credits = 0;
  let x402 = 0;
  let tsaFailures = 0;
  let browserlessFailures = 0;
  const latencies: number[] = [];
  const byUser = new Map<
    string,
    { packs: number; completed: number; failed: number }
  >();

  for (const row of rows) {
    if (row.status === "completed") completed += 1;
    else if (row.status === "failed") failed += 1;
    else pending += 1;

    const charged = Number(row.credits_charged ?? 0);
    if (charged === 0) allowance += 1;
    else if (charged > 0) credits += 1;

    const err = String(row.error ?? "");
    if (/TSA|timestamp|RFC\s*3161/i.test(err)) tsaFailures += 1;
    if (/Browserless|chromium|capture/i.test(err)) browserlessFailures += 1;

    if (row.created_at && row.completed_at && row.status === "completed") {
      const ms =
        new Date(row.completed_at).getTime() -
        new Date(row.created_at).getTime();
      if (Number.isFinite(ms) && ms >= 0) latencies.push(ms);
    }

    if (row.user_id) {
      const cur = byUser.get(row.user_id) ?? {
        packs: 0,
        completed: 0,
        failed: 0,
      };
      cur.packs += 1;
      if (row.status === "completed") cur.completed += 1;
      if (row.status === "failed") cur.failed += 1;
      byUser.set(row.user_id, cur);
    }
  }

  // x402 is not stored on packs; approximate via usage_events with null api_key if needed.
  // Prefer counting packs that charged credits but were not linked — leave x402 as usage probe.
  const { count: x402Count } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("operation", "evidencePack")
    .gte("created_at", since)
    .is("api_key_id", null);
  x402 = x402Count ?? 0;

  const { data: subs } = await supabase
    .from("evidence_subscriptions")
    .select("user_id, plan, status, packs_used_period, packs_per_month")
    .in("status", ["active", "trialing", "past_due"]);

  const planCounts: Record<string, number> = {
    starter: 0,
    pro: 0,
    business: 0,
  };
  let mrrEstimate = 0;
  for (const sub of subs ?? []) {
    if (sub.status === "active" || sub.status === "trialing") {
      planCounts[sub.plan] = (planCounts[sub.plan] ?? 0) + 1;
      const plan = EVIDENCE_PLANS.find((p) => p.id === sub.plan);
      if (plan) mrrEstimate += plan.priceUsd;
    }
  }

  const topUserIds = [...byUser.entries()]
    .sort((a, b) => b[1].packs - a[1].packs)
    .slice(0, 15)
    .map(([id]) => id);

  const { data: profiles } =
    topUserIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, email")
          .in("id", topUserIds)
      : { data: [] as { id: string; email: string | null }[] };

  const emailById = new Map(
    (profiles ?? []).map((p) => [p.id, p.email] as const),
  );
  const subByUser = new Map(
    (subs ?? []).map((s) => [s.user_id, s] as const),
  );

  const topUsers = topUserIds.map((id) => {
    const stats = byUser.get(id)!;
    const sub = subByUser.get(id);
    return {
      userId: id,
      email: emailById.get(id) ?? null,
      plan: sub?.plan ?? null,
      packsUsedPeriod: sub?.packs_used_period ?? null,
      packsPerMonth: sub?.packs_per_month ?? null,
      packs: stats.packs,
      completed: stats.completed,
      failed: stats.failed,
    };
  });

  latencies.sort((a, b) => a - b);

  const recent = rows.slice(0, 25).map((r) => ({
    id: r.id,
    status: r.status,
    creditsCharged: Number(r.credits_charged ?? 0),
    url: r.url,
    createdAt: r.created_at,
    error: r.error,
  }));

  return NextResponse.json({
    days,
    since,
    totals: {
      packs: rows.length,
      completed,
      failed,
      pending,
      allowance,
      credits,
      x402,
      tsaFailures,
      browserlessFailures,
      failureRate:
        rows.length > 0 ? Number(((failed / rows.length) * 100).toFixed(1)) : 0,
    },
    latencyMs: {
      p50: percentile(latencies, 50),
      p95: percentile(latencies, 95),
      sampleSize: latencies.length,
    },
    subscriptions: {
      byPlan: planCounts,
      mrrEstimateUsd: mrrEstimate,
      activeCount: Object.values(planCounts).reduce((a, b) => a + b, 0),
    },
    topUsers,
    recent,
  });
}
