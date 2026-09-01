import { NextResponse } from "next/server";
import type { CreditPackId } from "@/lib/pricing";
import { getPackById } from "@/lib/pricing";
import { requireSessionUser } from "@/lib/auth/session-api";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { getStripePackPriceId } from "@/lib/stripe/config";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured" },
      { status: 503 },
    );
  }

  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const { supabase, user } = auth;
  const body = (await request.json()) as { packId?: CreditPackId };
  const packId = body.packId;

  if (!packId || !["small", "medium", "large"].includes(packId)) {
    return NextResponse.json({ error: "Invalid pack" }, { status: 400 });
  }

  const priceId = getStripePackPriceId(packId);
  if (!priceId) {
    return NextResponse.json(
      {
        error: `Price not configured for ${packId}. Set STRIPE_PRICE_PACK_${packId.toUpperCase()}.`,
      },
      { status: 503 },
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const stripe = getStripe();
  const pack = getPackById(packId);

  let customerId: string | undefined;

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

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?checkout=success`,
    cancel_url: `${appUrl}/dashboard#billing`,
    metadata: {
      pack_id: packId,
      credits: String(pack.credits),
      supabase_user_id: user.id,
    },
    payment_intent_data: {
      setup_future_usage: "off_session",
      metadata: {
        pack_id: packId,
        credits: String(pack.credits),
        supabase_user_id: user.id,
        type: "purchase",
      },
    },
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
