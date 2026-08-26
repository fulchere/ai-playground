import type { OperationType } from "@/lib/pricing";
import { CREDIT_WEIGHTS } from "@/lib/pricing";
import { getStripe, isStripeConfigured, METER_EVENT_NAME } from "@/lib/stripe/client";

export type UsageEventPayload = {
  stripeCustomerId: string;
  operation: OperationType;
  quantity?: number;
  idempotencyKey?: string;
};

export function creditsForOperation(
  operation: OperationType,
  quantity = 1,
): number {
  return CREDIT_WEIGHTS[operation] * quantity;
}

/**
 * Report credit-weighted usage to Stripe Billing Meters.
 * Call after each billable API operation for subscribed customers.
 */
export async function reportMeterUsage({
  stripeCustomerId,
  operation,
  quantity = 1,
  idempotencyKey,
}: UsageEventPayload): Promise<void> {
  if (!isStripeConfigured()) return;

  const credits = creditsForOperation(operation, quantity);
  if (credits <= 0) return;

  const stripe = getStripe();
  await stripe.billing.meterEvents.create({
    event_name: METER_EVENT_NAME,
    payload: {
      stripe_customer_id: stripeCustomerId,
      value: String(Math.ceil(credits * 1000) / 1000),
    },
    identifier: idempotencyKey,
    timestamp: Math.floor(Date.now() / 1000),
  });
}

export function isOverIncludedCredits(
  creditsUsed: number,
  includedCredits: number,
): boolean {
  return creditsUsed > includedCredits;
}
