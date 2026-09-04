import type { AepRetentionDays } from "@/lib/evidence/constants";
import {
  EVIDENCE_PLANS,
  getEvidencePlan,
  isEvidencePlanId,
  type EvidencePlanId,
} from "@/lib/evidence/plans";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export type EvidenceSubscriptionStatus =
  | "active"
  | "past_due"
  | "canceled"
  | "incomplete"
  | "trialing";

export type EvidenceEntitlement = {
  userId: string;
  plan: EvidencePlanId;
  stripeSubscriptionId: string | null;
  stripePriceId: string | null;
  status: EvidenceSubscriptionStatus;
  packsPerMonth: number;
  packsUsedPeriod: number;
  packsRemaining: number;
  periodStart: string | null;
  periodEnd: string | null;
  defaultRetentionDays: AepRetentionDays;
  updatedAt: string;
};

type SubRow = {
  user_id: string;
  plan: string;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  status: string;
  packs_per_month: number;
  packs_used_period: number;
  period_start: string | null;
  period_end: string | null;
  default_retention_days: number;
  updated_at: string;
};

function rowToEntitlement(row: SubRow): EvidenceEntitlement {
  const packsPerMonth = Number(row.packs_per_month);
  const packsUsedPeriod = Number(row.packs_used_period);
  return {
    userId: row.user_id,
    plan: row.plan as EvidencePlanId,
    stripeSubscriptionId: row.stripe_subscription_id,
    stripePriceId: row.stripe_price_id,
    status: row.status as EvidenceSubscriptionStatus,
    packsPerMonth,
    packsUsedPeriod,
    packsRemaining: Math.max(0, packsPerMonth - packsUsedPeriod),
    periodStart: row.period_start,
    periodEnd: row.period_end,
    defaultRetentionDays: row.default_retention_days as AepRetentionDays,
    updatedAt: row.updated_at,
  };
}

export function isEntitlementBillable(
  ent: EvidenceEntitlement | null,
): ent is EvidenceEntitlement {
  return Boolean(ent && (ent.status === "active" || ent.status === "trialing"));
}

export async function getEvidenceEntitlement(
  userId: string,
): Promise<EvidenceEntitlement | null> {
  if (!isSupabaseServiceConfigured()) return null;
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("evidence_subscriptions")
    .select(
      "user_id, plan, stripe_subscription_id, stripe_price_id, status, packs_per_month, packs_used_period, period_start, period_end, default_retention_days, updated_at",
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToEntitlement(data as SubRow);
}

export type UpsertEvidenceSubscriptionInput = {
  userId: string;
  plan: EvidencePlanId;
  stripeSubscriptionId: string;
  stripePriceId: string;
  status: EvidenceSubscriptionStatus;
  periodStart: string | null;
  periodEnd: string | null;
  /** When true, reset packs_used_period to 0 (new billing period). */
  resetUsage?: boolean;
};

export async function upsertEvidenceSubscription(
  input: UpsertEvidenceSubscriptionInput,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const plan = getEvidencePlan(input.plan);
  const supabase = createServiceClient();
  const now = new Date().toISOString();

  const existing = await getEvidenceEntitlement(input.userId);
  const periodChanged =
    input.resetUsage ||
    (existing?.periodStart &&
      input.periodStart &&
      existing.periodStart !== input.periodStart);

  const { error } = await supabase.from("evidence_subscriptions").upsert(
    {
      user_id: input.userId,
      plan: input.plan,
      stripe_subscription_id: input.stripeSubscriptionId,
      stripe_price_id: input.stripePriceId,
      status: input.status,
      packs_per_month: plan.packsPerMonth,
      packs_used_period: periodChanged ? 0 : (existing?.packsUsedPeriod ?? 0),
      period_start: input.periodStart,
      period_end: input.periodEnd,
      default_retention_days: plan.defaultRetentionDays,
      updated_at: now,
      ...(existing ? {} : { created_at: now }),
    },
    { onConflict: "user_id" },
  );
  if (error) {
    throw new Error(`evidence_subscriptions upsert failed: ${error.message}`);
  }
}

export async function markEvidenceSubscriptionCanceled(
  userId: string,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase
    .from("evidence_subscriptions")
    .update({
      status: "canceled",
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);
}

/**
 * Try to consume one included pack from the monthly allowance.
 * Returns true if allowance was used (no credit charge).
 */
export async function tryConsumeEvidenceAllowance(
  userId: string,
): Promise<{ included: true; entitlement: EvidenceEntitlement } | { included: false }> {
  const ent = await getEvidenceEntitlement(userId);
  if (!isEntitlementBillable(ent)) return { included: false };
  if (ent.packsUsedPeriod >= ent.packsPerMonth) return { included: false };

  if (!isSupabaseServiceConfigured()) {
    return { included: true, entitlement: ent };
  }

  const supabase = createServiceClient();
  const nextUsed = ent.packsUsedPeriod + 1;
  const { data, error } = await supabase
    .from("evidence_subscriptions")
    .update({
      packs_used_period: nextUsed,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("packs_used_period", ent.packsUsedPeriod)
    .eq("status", ent.status)
    .select(
      "user_id, plan, stripe_subscription_id, stripe_price_id, status, packs_per_month, packs_used_period, period_start, period_end, default_retention_days, updated_at",
    )
    .maybeSingle();

  if (error || !data) {
    // Concurrent consume — fall back to credits
    return { included: false };
  }

  return {
    included: true,
    entitlement: rowToEntitlement(data as SubRow),
  };
}

export function resolveEvidencePlanFromPriceId(
  priceId: string,
): EvidencePlanId | null {
  for (const plan of EVIDENCE_PLANS) {
    const envId = process.env[plan.stripeEnvKey]?.trim();
    if (envId && envId === priceId) return plan.id;
  }
  return null;
}

export function resolveEvidencePlanFromMetadata(
  metadata: Record<string, string> | null | undefined,
): EvidencePlanId | null {
  const raw = metadata?.evidence_plan?.trim();
  if (raw && isEvidencePlanId(raw)) return raw;
  return null;
}

export { EVIDENCE_PLANS, getEvidencePlan, isEvidencePlanId };
