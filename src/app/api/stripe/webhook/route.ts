import { NextResponse } from "next/server";
import Stripe from "stripe";
import { type CreditPackId } from "@/lib/pricing";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { getPackIdFromPriceId } from "@/lib/stripe/config";
import { grantPackCredits } from "@/lib/stripe/auto-refill";
import { clearUsageAlertsForUser } from "@/lib/alerts/usage-alerts";
import { FREE_TIER_CREDITS } from "@/lib/pricing";

async function resolveUserId(
  metadata: Stripe.Metadata | null,
  customerId: string | null,
): Promise<string | null> {
  if (metadata?.supabase_user_id) return metadata.supabase_user_id;

  if (!isSupabaseServiceConfigured() || !customerId) return null;
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return data?.id ?? null;
}

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Missing webhook config" }, { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "payment") break;

      const userId = await resolveUserId(
        session.metadata,
        typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
      );
      const packId = (session.metadata?.pack_id ?? "") as CreditPackId;
      if (!userId || !packId) break;

      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;

      await grantPackCredits({
        userId,
        packId,
        referenceId: `checkout-${session.id}`,
        checkoutSessionId: session.id,
        paymentIntentId: paymentIntentId ?? undefined,
        amountUsdCents: session.amount_total ?? 0,
      });
      await clearUsageAlertsForUser(userId);
      break;
    }
    case "payment_intent.succeeded": {
      const pi = event.data.object as Stripe.PaymentIntent;
      if (pi.metadata?.type !== "auto_refill" && pi.metadata?.type !== "purchase") break;

      const userId = await resolveUserId(
        pi.metadata,
        typeof pi.customer === "string" ? pi.customer : pi.customer?.id ?? null,
      );
      const packId = (pi.metadata?.pack_id ?? "medium") as CreditPackId;
      if (!userId) break;

      await grantPackCredits({
        userId,
        packId,
        referenceId: `pi-${pi.id}`,
        paymentIntentId: pi.id,
        amountUsdCents: pi.amount,
      });
      await clearUsageAlertsForUser(userId);
      break;
    }
    case "payment_intent.payment_failed": {
      const pi = event.data.object as Stripe.PaymentIntent;
      if (pi.metadata?.type !== "auto_refill") break;
      const userId = pi.metadata.supabase_user_id;
      if (!userId || !isSupabaseServiceConfigured()) break;
      const supabase = createServiceClient();
      await supabase
        .from("profiles")
        .update({ auto_refill_enabled: false, updated_at: new Date().toISOString() })
        .eq("id", userId);
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId =
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;
      if (!isSupabaseServiceConfigured()) break;
      const supabase = createServiceClient();
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, included_credits, credits_used_this_period")
        .eq("stripe_customer_id", customerId)
        .maybeSingle();
      if (!profile) break;

      const remaining = Math.max(
        0,
        Number(profile.included_credits) - Number(profile.credits_used_this_period),
      );

      await supabase
        .from("profiles")
        .update({
          stripe_subscription_id: null,
          subscription_status: "canceled",
          credit_balance: remaining,
          account_type: remaining > 0 ? "paid" : "free",
          free_credits_remaining: remaining > 0 ? 0 : FREE_TIER_CREDITS,
          churned_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
