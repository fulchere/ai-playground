/** Evidence Pack subscription add-on catalog (alongside prepaid credits). */

export type EvidencePlanId = "starter" | "pro" | "business";

export type EvidencePlan = {
  id: EvidencePlanId;
  name: string;
  priceUsd: number;
  packsPerMonth: number;
  defaultRetentionDays: 90 | 365;
  /** Applied to evidencePack API rate limit when plan is active. */
  rateLimitPerMin: number;
  stripeEnvKey: string;
};

export const EVIDENCE_PLANS: EvidencePlan[] = [
  {
    id: "starter",
    name: "Evidence Starter",
    priceUsd: 19,
    packsPerMonth: 40,
    defaultRetentionDays: 90,
    rateLimitPerMin: 80,
    stripeEnvKey: "STRIPE_PRICE_EVIDENCE_STARTER",
  },
  {
    id: "pro",
    name: "Evidence Pro",
    priceUsd: 49,
    packsPerMonth: 150,
    defaultRetentionDays: 365,
    rateLimitPerMin: 80,
    stripeEnvKey: "STRIPE_PRICE_EVIDENCE_PRO",
  },
  {
    id: "business",
    name: "Evidence Business",
    priceUsd: 149,
    packsPerMonth: 600,
    defaultRetentionDays: 365,
    rateLimitPerMin: 160,
    stripeEnvKey: "STRIPE_PRICE_EVIDENCE_BUSINESS",
  },
];

export function getEvidencePlan(id: EvidencePlanId): EvidencePlan {
  const plan = EVIDENCE_PLANS.find((p) => p.id === id);
  if (!plan) throw new Error(`Unknown evidence plan: ${id}`);
  return plan;
}

export function isEvidencePlanId(value: string): value is EvidencePlanId {
  return EVIDENCE_PLANS.some((p) => p.id === value);
}
