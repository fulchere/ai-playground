import type { SupabaseClient } from "@supabase/supabase-js";
import {
  BASE_SIGNUP_CREDITS,
  TRUST_BLOCK_LABELS,
  type TrustBlockReason,
} from "@/lib/trust/signup-trust";

export type FraudLogRow = {
  id: string;
  userId: string;
  email: string | null;
  githubUsername: string | null;
  signupIp: string | null;
  trustStatus: string;
  blockReason: string | null;
  signals: Record<string, unknown>;
  referredBy: string | null;
  referrerEmail: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

export type FraudSummary = {
  blockedTotal: number;
  blockedLast24h: number;
  blockedLast7d: number;
  topReasons: { reason: string; count: number }[];
  creditsPrevented: number;
  blockRatePercent: number;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

type ProfileSnippet = {
  id: string;
  email: string | null;
  github_username: string | null;
  signup_ip: string | null;
  trust_status: string;
  referred_by: string | null;
};

export async function fetchFraudLogs(
  service: SupabaseClient,
  params: {
    status?: string;
    reason?: string;
    since?: string;
    q?: string;
    limit?: number;
    offset?: number;
  },
): Promise<{ logs: FraudLogRow[]; total: number }> {
  const limit = params.limit ?? 50;
  const offset = params.offset ?? 0;
  const status = params.status ?? "blocked";
  const q = params.q?.trim();

  let matchingUserIds: string[] | null = null;
  if (q) {
    if (UUID_RE.test(q)) {
      matchingUserIds = [q];
    } else {
      const pattern = `%${escapeIlike(q)}%`;
      const { data: profiles } = await service
        .from("profiles")
        .select("id")
        .or(
          `email.ilike.${pattern},github_username.ilike.${pattern},signup_ip.ilike.${pattern}`,
        )
        .limit(200);
      matchingUserIds = (profiles ?? []).map((p) => p.id);
      if (matchingUserIds.length === 0) {
        return { logs: [], total: 0 };
      }
    }
  }

  let query = service
    .from("signup_trust_checks")
    .select("id, user_id, signals, decision, block_reason, created_at, reviewed_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (status !== "all") {
    query = query.eq("decision", status);
  }
  if (params.reason) {
    query = query.eq("block_reason", params.reason);
  }
  if (params.since) {
    query = query.gte("created_at", params.since);
  }
  if (matchingUserIds) {
    query = query.in("user_id", matchingUserIds);
  }

  const { data: checks, count, error } = await query;
  if (error) throw new Error(error.message);

  const userIds = [...new Set((checks ?? []).map((c) => c.user_id))];
  const profileMap = new Map<string, ProfileSnippet>();
  if (userIds.length > 0) {
    const { data: profiles } = await service
      .from("profiles")
      .select(
        "id, email, github_username, signup_ip, trust_status, referred_by",
      )
      .in("id", userIds);
    for (const p of profiles ?? []) {
      profileMap.set(p.id, p as ProfileSnippet);
    }
  }

  const referrerIds = [
    ...new Set(
      [...profileMap.values()]
        .map((p) => p.referred_by)
        .filter(Boolean) as string[],
    ),
  ];
  const referrerEmails = new Map<string, string>();
  if (referrerIds.length > 0) {
    const { data: referrers } = await service
      .from("profiles")
      .select("id, email")
      .in("id", referrerIds);
    for (const r of referrers ?? []) {
      if (r.email) referrerEmails.set(r.id, r.email);
    }
  }

  const logs: FraudLogRow[] = (checks ?? []).map((row) => {
    const profile = profileMap.get(row.user_id);
    return {
      id: row.id,
      userId: row.user_id,
      email: profile?.email ?? null,
      githubUsername: profile?.github_username ?? null,
      signupIp: profile?.signup_ip ?? null,
      trustStatus: profile?.trust_status ?? row.decision,
      blockReason: row.block_reason,
      signals: (row.signals as Record<string, unknown>) ?? {},
      referredBy: profile?.referred_by ?? null,
      referrerEmail: profile?.referred_by
        ? (referrerEmails.get(profile.referred_by) ?? null)
        : null,
      createdAt: row.created_at,
      reviewedAt: row.reviewed_at,
    };
  });

  return { logs, total: count ?? 0 };
}

export async function fetchFraudSummary(
  service: SupabaseClient,
): Promise<FraudSummary> {
  const now = Date.now();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    { count: blockedTotal },
    { count: blockedLast24h },
    { count: blockedLast7d },
    { count: totalChecks },
    { data: reasonRows },
  ] = await Promise.all([
    service
      .from("signup_trust_checks")
      .select("id", { count: "exact", head: true })
      .eq("decision", "blocked"),
    service
      .from("signup_trust_checks")
      .select("id", { count: "exact", head: true })
      .eq("decision", "blocked")
      .gte("created_at", dayAgo),
    service
      .from("signup_trust_checks")
      .select("id", { count: "exact", head: true })
      .eq("decision", "blocked")
      .gte("created_at", weekAgo),
    service
      .from("signup_trust_checks")
      .select("id", { count: "exact", head: true }),
    service
      .from("signup_trust_checks")
      .select("block_reason")
      .eq("decision", "blocked")
      .not("block_reason", "is", null),
  ]);

  const reasonCounts = new Map<string, number>();
  for (const row of reasonRows ?? []) {
    const r = row.block_reason as string;
    reasonCounts.set(r, (reasonCounts.get(r) ?? 0) + 1);
  }
  const topReasons = [...reasonCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([reason, count]) => ({
      reason: TRUST_BLOCK_LABELS[reason as TrustBlockReason] ?? reason,
      count,
    }));

  const blocked = blockedTotal ?? 0;
  const total = totalChecks ?? 0;
  const blockRatePercent =
    total > 0 ? Math.round((blocked / total) * 1000) / 10 : 0;

  return {
    blockedTotal: blocked,
    blockedLast24h: blockedLast24h ?? 0,
    blockedLast7d: blockedLast7d ?? 0,
    topReasons,
    creditsPrevented: blocked * BASE_SIGNUP_CREDITS,
    blockRatePercent,
  };
}
