export type OperationType =
  | "screenshot"
  | "pdf"
  | "og"
  | "qr"
  | "linkPreview"
  | "jsonValidate"
  | "shipPack"
  | "shipVerify"
  | "shipBundle"
  | "shipBundlePremium"
  | "moneyAllocate"
  | "businessDays"
  | "qrDecode"
  | "evidencePack";

export type AccountType = "free" | "paid";

export type CreditPackId = "small" | "medium" | "large";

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
  shipVerify: 1.0,
  shipBundle: 1.5,
  shipBundlePremium: 2.5,
  screenshot: 1.0,
  pdf: 2.5,
  evidencePack: 10,
};

export const SIGNUP_CREDITS = 1_000;
export const AUTO_REFILL_DEFAULT_THRESHOLD = 500;
export const AUTO_REFILL_DEFAULT_PACK_ID: CreditPackId = "medium";
export const PAYG_USD_PER_CREDIT = 0.002;

export type CreditPack = {
  id: CreditPackId;
  name: string;
  priceUsd: number;
  credits: number;
  stripeEnvKey: string;
  badge?: "best-value";
};

export const CREDIT_PACKS: CreditPack[] = [
  {
    id: "small",
    name: "2,500 credits",
    priceUsd: 5,
    credits: 2_500,
    stripeEnvKey: "STRIPE_PRICE_PACK_SMALL",
  },
  {
    id: "medium",
    name: "6,000 credits",
    priceUsd: 10,
    credits: 6_000,
    stripeEnvKey: "STRIPE_PRICE_PACK_MEDIUM",
    badge: "best-value",
  },
  {
    id: "large",
    name: "20,000 credits",
    priceUsd: 25,
    credits: 20_000,
    stripeEnvKey: "STRIPE_PRICE_PACK_LARGE",
  },
];

export const ACCOUNT_ENTITLEMENTS = {
  free: {
    watermark: true,
    rateLimitPerMin: 20,
    mcpAccess: true,
    label: "Free",
  },
  paid: {
    watermark: false,
    rateLimitPerMin: 80,
    mcpAccess: true,
    label: "Paid",
  },
} as const satisfies Record<
  AccountType,
  {
    watermark: boolean;
    rateLimitPerMin: number;
    mcpAccess: boolean;
    label: string;
  }
>;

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

export function getPackById(id: CreditPackId): CreditPack {
  const pack = CREDIT_PACKS.find((p) => p.id === id);
  if (!pack) throw new Error(`Unknown pack: ${id}`);
  return pack;
}

export function recommendPack(creditsNeeded: number): CreditPack {
  const sorted = [...CREDIT_PACKS].sort((a, b) => a.credits - b.credits);
  return sorted.find((p) => p.credits >= creditsNeeded) ?? sorted[sorted.length - 1]!;
}

export function getAvailableCredits(profile: {
  credit_balance: number;
  free_credits_remaining: number;
  account_type: AccountType;
}): number {
  if (profile.account_type === "free") {
    return Number(profile.free_credits_remaining) + Number(profile.credit_balance);
  }
  return Number(profile.credit_balance);
}

export function isPaidAccount(profile: {
  account_type: AccountType;
  credit_balance?: number;
}): boolean {
  return profile.account_type === "paid" || Number(profile.credit_balance ?? 0) > 0;
}

export function estimatePaygCost(creditsNeeded: number): number {
  return creditsNeeded * PAYG_USD_PER_CREDIT;
}

export function x402PriceForOperation(operation: OperationType): string {
  const usd = CREDIT_WEIGHTS[operation] * PAYG_USD_PER_CREDIT;
  if (usd < 0.001) return `$${usd.toFixed(4)}`;
  if (usd < 0.01) return `$${usd.toFixed(3)}`;
  return `$${usd.toFixed(2)}`;
}

export function formatPerUnitPayg(): {
  screenshot: string;
  pdf: string;
  og: string;
  qr: string;
} {
  const fmt = (weight: number) => `$${(weight * PAYG_USD_PER_CREDIT).toFixed(3)}`;
  return {
    screenshot: fmt(CREDIT_WEIGHTS.screenshot),
    pdf: fmt(CREDIT_WEIGHTS.pdf),
    og: fmt(CREDIT_WEIGHTS.og),
    qr: fmt(CREDIT_WEIGHTS.qr),
  };
}

/** Lowest pack price for marketing copy. */
export const PAID_PLAN_STARTING_PRICE = CREDIT_PACKS[0]!.priceUsd;
