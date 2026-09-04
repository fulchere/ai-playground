import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import { getEvidencePlan, isEvidencePlanId } from "@/lib/evidence/plans";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { getStripeEvidencePriceId } from "@/lib/stripe/evidence-config";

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
  const body = (await request.json()) as { planId?: string };
  const planId = body.planId?.trim() ?? "";

  if (!isEvidencePlanId(planId)) {
    return NextResponse.json(
      { error: "Invalid plan. Use starter, pro, or business." },
      { status: 400 },
    );
  }

  const priceId = getStripeEvidencePriceId(planId);
  if (!priceId) {
    return NextResponse.json(
      {
        error: `Price not configured for ${planId}. Set STRIPE_PRICE_EVIDENCE_${planId.toUpperCase()}.`,
      },
      { status: 503 },
    );
  }

  const plan = getEvidencePlan(planId);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const stripe = getStripe();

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
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?evidence=subscribed`,
    cancel_url: `${appUrl}/dashboard#evidence-plan`,
    allow_promotion_codes: true,
    metadata: {
      type: "evidence_addon",
      evidence_plan: plan.id,
      packs_per_month: String(plan.packsPerMonth),
      supabase_user_id: user.id,
    },
    subscription_data: {
      metadata: {
        type: "evidence_addon",
        evidence_plan: plan.id,
        packs_per_month: String(plan.packsPerMonth),
        supabase_user_id: user.id,
      },
    },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
