import type { BillingInterval, TierId } from "@/lib/pricing";
import { getTierById } from "@/lib/pricing";

const STRIPE_PRICES: Record<
  Exclude<TierId, "developer">,
  { monthly?: string; annual?: string }
> = {
  starter: {
    monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY,
    annual: process.env.STRIPE_PRICE_STARTER_ANNUAL,
  },
  build: {
    monthly: process.env.STRIPE_PRICE_BUILD_MONTHLY,
    annual: process.env.STRIPE_PRICE_BUILD_ANNUAL,
  },
  scale: {
    monthly: process.env.STRIPE_PRICE_SCALE_MONTHLY,
    annual: process.env.STRIPE_PRICE_SCALE_ANNUAL,
  },
};

export function getStripePriceId(
  tierId: TierId,
  interval: BillingInterval,
): string | undefined {
  if (tierId === "developer") return undefined;
  const prices = STRIPE_PRICES[tierId];
  return interval === "annual" ? prices.annual : prices.monthly;
}

/** Map Stripe price IDs back to tier IDs for webhook handling. */
export function getTierIdFromPriceId(priceId: string): TierId | null {
  const tiers = ["starter", "build", "scale"] as const;
  for (const tierId of tiers) {
    const prices = STRIPE_PRICES[tierId];
    if (prices.monthly === priceId || prices.annual === priceId) {
      return tierId;
    }
  }
  return null;
}

/** Product/price setup reference for Stripe Dashboard or CLI. */
export const STRIPE_CATALOG = {
  products: {
    starter: { name: "ForgeKit Starter", tier: "starter" as const },
    build: { name: "ForgeKit Build", tier: "build" as const },
    scale: { name: "ForgeKit Scale", tier: "scale" as const },
  },
  meter: {
    displayName: "ForgeKit API Credits",
    eventName: "forgekit_credits",
    aggregation: "sum" as const,
  },
} as const;

export function getTierCredits(tierId: TierId): number {
  return getTierById(tierId).creditsPerMonth;
}
