import {
  CREDIT_PACKS,
  CREDIT_WEIGHTS,
  FREE_TIER_CREDITS,
  PAYG_USD_PER_CREDIT,
  formatPerUnitPayg,
} from "@/lib/pricing";
import { X402_PRICES } from "@/lib/x402/prices";

export const FREE_TIER_LINE = `${FREE_TIER_CREDITS.toLocaleString()} free credits every month — no card required.`;

export const PAYG_HEADLINE =
  "Pay as you go: buy credit packs when you need more, or pay per call with x402 USDC.";

export const PACK_SUMMARY = CREDIT_PACKS.map(
  (p) => `$${p.priceUsd} → ${p.credits.toLocaleString()} credits`,
).join(" · ");

export const PER_OPERATION_PAYG = formatPerUnitPayg();

export function paygCostLine(): string {
  const u = PER_OPERATION_PAYG;
  return `≈ ${u.screenshot}/screenshot · ${u.pdf}/PDF · ${u.og}/OG · ${u.qr}/QR at ~$${PAYG_USD_PER_CREDIT}/credit`;
}

export const X402_SUMMARY = `x402 USDC on Base: QR ${X402_PRICES.qr}, OG ${X402_PRICES.og}, screenshot ${X402_PRICES.screenshot}, PDF ${X402_PRICES.pdf}`;

export function creditsForScreenshots(count: number): number {
  return count * CREDIT_WEIGHTS.screenshot;
}

export function paygUsdForScreenshots(count: number): string {
  return `$${(creditsForScreenshots(count) * PAYG_USD_PER_CREDIT).toFixed(2)}`;
}
