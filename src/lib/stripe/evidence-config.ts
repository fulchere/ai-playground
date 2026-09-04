import {
  EVIDENCE_PLANS,
  type EvidencePlanId,
} from "@/lib/evidence/plans";

const PRICE_ENV: Record<EvidencePlanId, string | undefined> = {
  starter: process.env.STRIPE_PRICE_EVIDENCE_STARTER,
  pro: process.env.STRIPE_PRICE_EVIDENCE_PRO,
  business: process.env.STRIPE_PRICE_EVIDENCE_BUSINESS,
};

export function getStripeEvidencePriceId(
  planId: EvidencePlanId,
): string | undefined {
  return PRICE_ENV[planId]?.trim() || undefined;
}

export function getEvidencePlanIdFromPriceId(
  priceId: string,
): EvidencePlanId | null {
  for (const plan of EVIDENCE_PLANS) {
    if (PRICE_ENV[plan.id]?.trim() === priceId) return plan.id;
  }
  return null;
}

export const STRIPE_EVIDENCE_CATALOG = EVIDENCE_PLANS.map((plan) => ({
  id: plan.id,
  name: plan.name,
  packsPerMonth: plan.packsPerMonth,
  priceUsd: plan.priceUsd,
  defaultRetentionDays: plan.defaultRetentionDays,
}));
