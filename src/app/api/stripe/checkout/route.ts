import { NextResponse } from "next/server";
import type { BillingInterval, TierId } from "@/lib/pricing";
import { getTierById } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { getStripePriceId } from "@/lib/stripe/config";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured" },
      { status: 503 },
    );
  }

  const body = (await request.json()) as {
    tierId?: TierId;
    interval?: BillingInterval;
  };

  const tierId = body.tierId;
  const interval = body.interval ?? "monthly";

  if (!tierId || tierId === "developer") {
    return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
  }

  const priceId = getStripePriceId(tierId, interval);
  if (!priceId) {
    return NextResponse.json(
      {
        error: `Price not configured for ${tierId} (${interval}). Set STRIPE_PRICE_${tierId.toUpperCase()}_${interval === "annual" ? "ANNUAL" : "MONTHLY"}.`,
      },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const stripe = getStripe();
  const tier = getTierById(tierId);

  let customerId: string | undefined;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    customerId = profile?.stripe_customer_id ?? undefined;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
      await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?checkout=success`,
    cancel_url: `${appUrl}/#pricing`,
    metadata: {
      tier_id: tierId,
      billing_interval: interval,
      included_credits: String(tier.creditsPerMonth),
    },
    subscription_data: {
      metadata: {
        tier_id: tierId,
        billing_interval: interval,
        included_credits: String(tier.creditsPerMonth),
      },
    },
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url });
}
