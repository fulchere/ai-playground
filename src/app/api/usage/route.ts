import { NextResponse } from "next/server";
import type { OperationType } from "@/lib/pricing";
import { getTierById } from "@/lib/pricing";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import {
  creditsForOperation,
  reportMeterUsage,
} from "@/lib/stripe/meters";
import { isStripeConfigured } from "@/lib/stripe/client";

const VALID_OPERATIONS: OperationType[] = [
  "screenshot",
  "pdf",
  "og",
  "qr",
  "linkPreview",
  "jsonValidate",
  "shipPack",
  "shipVerify",
  "moneyAllocate",
  "businessDays",
  "qrDecode",
];

/**
 * Record billable API usage: persist to Supabase and report to Stripe Meters.
 * Called by API middleware after successful operations.
 */
export async function POST(request: Request) {
  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const body = (await request.json()) as {
    userId?: string;
    operation?: OperationType;
    quantity?: number;
    idempotencyKey?: string;
  };

  const { userId, operation, quantity = 1, idempotencyKey } = body;

  if (!userId || !operation || !VALID_OPERATIONS.includes(operation)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const credits = creditsForOperation(operation, quantity);
  const supabase = createServiceClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "stripe_customer_id, subscription_tier, included_credits, credits_used_this_period, spending_cap_enabled",
    )
    .eq("id", userId)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const tier = getTierById(profile.subscription_tier);
  const newUsage =
    Number(profile.credits_used_this_period) + credits;

  if (
    tier.monthlyPrice === 0 &&
    newUsage > profile.included_credits
  ) {
    return NextResponse.json(
      { error: "Free tier credit limit reached", code: "QUOTA_EXCEEDED" },
      { status: 429 },
    );
  }

  if (
    profile.spending_cap_enabled &&
    tier.monthlyPrice > 0 &&
    !tier.overagePerCredit &&
    newUsage > profile.included_credits
  ) {
    return NextResponse.json(
      { error: "Included credits exhausted", code: "QUOTA_EXCEEDED" },
      { status: 429 },
    );
  }

  const { error: insertError } = await supabase.from("usage_events").insert({
    user_id: userId,
    operation,
    credits,
    idempotency_key: idempotencyKey ?? null,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  await supabase
    .from("profiles")
    .update({
      credits_used_this_period: newUsage,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (
    isStripeConfigured() &&
    profile.stripe_customer_id &&
    tier.monthlyPrice > 0
  ) {
    await reportMeterUsage({
      stripeCustomerId: profile.stripe_customer_id,
      operation,
      quantity,
      idempotencyKey,
    });
  }

  const usagePercent = (newUsage / profile.included_credits) * 100;

  return NextResponse.json({
    ok: true,
    creditsUsed: newUsage,
    creditsIncluded: profile.included_credits,
    usagePercent: Math.round(usagePercent),
    alert:
      usagePercent >= 100
        ? "limit_reached"
        : usagePercent >= 90
          ? "90_percent"
          : usagePercent >= 75
            ? "75_percent"
            : usagePercent >= 50
              ? "50_percent"
              : null,
  });
}
