export type BillingInterval = "monthly" | "annual";

export type TierId = "developer" | "starter" | "build" | "scale";

export type OperationType =
  | "screenshot"
  | "pdf"
  | "og"
  | "qr"
  | "linkPreview"
  | "jsonValidate"
  | "shipPack"
  | "shipVerify"
  | "moneyAllocate"
  | "businessDays"
  | "qrDecode";

/** Credit cost per operation (unified credit pool). */
export const CREDIT_WEIGHTS: Record<OperationType, number> = {
  qr: 0.25,
  qrDecode: 0.25,
  moneyAllocate: 0.25,
  businessDays: 0.25,
  og: 0.5,
  linkPreview: 0.5,
  jsonValidate: 0.5,
  shipPack: 0.5,
  screenshot: 1.0,
  shipVerify: 1.0,
  pdf: 2.5,
};

export type PricingTier = {
  id: TierId;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  creditsPerMonth: number;
  overagePerCredit: number | null;
  rateLimitPerMin: number;
  watermark: boolean;
  mcpAccess: boolean;
  webhooks: boolean;
  priorityQueue: boolean;
  sla: string | null;
  badge?: "most-popular";
};

export const ANNUAL_DISCOUNT = 0.17;

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "developer",
    name: "Developer",
    description: "Integrate and evaluate, no credit card required.",
    monthlyPrice: 0,
    annualPrice: 0,
    creditsPerMonth: 250,
    overagePerCredit: null,
    rateLimitPerMin: 20,
    watermark: true,
    mcpAccess: false,
    webhooks: false,
    priorityQueue: false,
    sla: null,
  },
  {
    id: "starter",
    name: "Starter",
    description: "Side projects and early prototypes.",
    monthlyPrice: 19,
    annualPrice: 15,
    creditsPerMonth: 2_000,
    overagePerCredit: 0.012,
    rateLimitPerMin: 40,
    watermark: true,
    mcpAccess: false,
    webhooks: false,
    priorityQueue: false,
    sla: null,
  },
  {
    id: "build",
    name: "Build",
    description: "Production apps with full API access.",
    monthlyPrice: 49,
    annualPrice: 39,
    creditsPerMonth: 12_000,
    overagePerCredit: 0.006,
    rateLimitPerMin: 80,
    watermark: false,
    mcpAccess: true,
    webhooks: true,
    priorityQueue: false,
    sla: null,
    badge: "most-popular",
  },
  {
    id: "scale",
    name: "Scale",
    description: "High-volume production workloads.",
    monthlyPrice: 99,
    annualPrice: 79,
    creditsPerMonth: 60_000,
    overagePerCredit: 0.003,
    rateLimitPerMin: 200,
    watermark: false,
    mcpAccess: true,
    webhooks: true,
    priorityQueue: true,
    sla: "99.9%",
  },
];

export type UsageEstimate = {
  screenshots: number;
  pdfs: number;
  ogImages: number;
  qrCodes: number;
};

export function calculateCredits(usage: UsageEstimate): number {
  return (
    usage.screenshots * CREDIT_WEIGHTS.screenshot +
    usage.pdfs * CREDIT_WEIGHTS.pdf +
    usage.ogImages * CREDIT_WEIGHTS.og +
    usage.qrCodes * CREDIT_WEIGHTS.qr
  );
}

export function recommendTier(creditsNeeded: number): TierId {
  if (creditsNeeded <= PRICING_TIERS[0].creditsPerMonth) return "developer";
  if (creditsNeeded <= PRICING_TIERS[1].creditsPerMonth) return "starter";
  if (creditsNeeded <= PRICING_TIERS[2].creditsPerMonth) return "build";
  if (creditsNeeded <= PRICING_TIERS[3].creditsPerMonth) return "scale";
  return "scale";
}

export function getTierById(id: TierId): PricingTier {
  const tier = PRICING_TIERS.find((t) => t.id === id);
  if (!tier) throw new Error(`Unknown tier: ${id}`);
  return tier;
}

export function getDisplayPrice(tier: PricingTier, interval: BillingInterval): number {
  return interval === "annual" ? tier.annualPrice : tier.monthlyPrice;
}

/** Per-unit equivalents at included volume for paid tiers. */
export function getPerUnitEquivalents(tier: PricingTier): {
  screenshot: string;
  pdf: string;
  og: string;
  qr: string;
} | null {
  if (tier.monthlyPrice === 0) return null;
  const price = tier.monthlyPrice;
  const credits = tier.creditsPerMonth;
  const fmt = (weight: number) =>
    `$${((price / credits) * weight).toFixed(3)}`;
  return {
    screenshot: fmt(CREDIT_WEIGHTS.screenshot),
    pdf: fmt(CREDIT_WEIGHTS.pdf),
    og: fmt(CREDIT_WEIGHTS.og),
    qr: fmt(CREDIT_WEIGHTS.qr),
  };
}

export function estimateMonthlyCost(
  tier: PricingTier,
  creditsNeeded: number,
  interval: BillingInterval,
): number {
  const base = getDisplayPrice(tier, interval);
  const included = tier.creditsPerMonth;
  if (creditsNeeded <= included || !tier.overagePerCredit) {
    return base;
  }
  const overageCredits = creditsNeeded - included;
  return base + overageCredits * tier.overagePerCredit;
}

export const PAID_TIERS = PRICING_TIERS.filter((t) => t.monthlyPrice > 0);
