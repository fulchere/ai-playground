import { CREDIT_PACKS, getPackById, type CreditPackId } from "@/lib/pricing";
import {
  getEvidencePlanIdFromPriceId,
  getStripeEvidencePriceId,
  STRIPE_EVIDENCE_CATALOG,
} from "@/lib/stripe/evidence-config";

const PACK_PRICE_ENV: Record<CreditPackId, string | undefined> = {
  small: process.env.STRIPE_PRICE_PACK_SMALL,
  medium: process.env.STRIPE_PRICE_PACK_MEDIUM,
  large: process.env.STRIPE_PRICE_PACK_LARGE,
};

export function getStripePackPriceId(packId: CreditPackId): string | undefined {
  return PACK_PRICE_ENV[packId];
}

export function getPackIdFromPriceId(priceId: string): CreditPackId | null {
  for (const pack of CREDIT_PACKS) {
    if (PACK_PRICE_ENV[pack.id] === priceId) return pack.id;
  }
  return null;
}

export const STRIPE_CATALOG = {
  packs: CREDIT_PACKS.map((pack) => ({
    id: pack.id,
    name: `ForgeKit Credits — ${pack.name}`,
    credits: pack.credits,
    priceUsd: pack.priceUsd,
  })),
  evidence: STRIPE_EVIDENCE_CATALOG,
} as const;

export function getPackCredits(packId: CreditPackId): number {
  return getPackById(packId).credits;
}

export { getStripeEvidencePriceId, getEvidencePlanIdFromPriceId };
