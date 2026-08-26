import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getTierById, type TierId } from "@/lib/pricing";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { getTierIdFromPriceId } from "@/lib/stripe/config";
import { clearUsageAlertsForUser } from "@/lib/alerts/usage-alerts";

async function syncSubscription(
  subscription: Stripe.Subscription,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;

  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const priceId = subscription.items.data[0]?.price.id;
  const tierId =
    (subscription.metadata.tier_id as TierId | undefined) ??
    (priceId ? getTierIdFromPriceId(priceId) : null) ??
    "developer";

  const tier = getTierById(tierId);
  const interval =
    subscription.metadata.billing_interval === "annual" ? "annual" : "monthly";

  const firstItem = subscription.items.data[0];
  const periodStart = firstItem?.current_period_start;
  const periodEnd = firstItem?.current_period_end;

  const supabase = createServiceClient();

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("subscription_tier")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  const previousTier = existingProfile?.subscription_tier as TierId | undefined;
  const isDowngrade =
    previousTier &&
    previousTier !== tierId &&
    getTierById(previousTier).monthlyPrice > tier.monthlyPrice;

  const updatePayload: Record<string, unknown> = {
      stripe_subscription_id: subscription.id,
      subscription_tier: tierId,
      billing_interval: tierId === "developer" ? null : interval,
      subscription_status: subscription.status,
      included_credits: tier.creditsPerMonth,
      credits_used_this_period: 0,
      period_start: periodStart
        ? new Date(periodStart * 1000).toISOString()
        : null,
      period_end: periodEnd
        ? new Date(periodEnd * 1000).toISOString()
        : null,
      updated_at: new Date().toISOString(),
    };
  if (isDowngrade) {
    updatePayload.downgraded_at = new Date().toISOString();
  }

  await supabase.from("profiles").update(updatePayload).eq("stripe_customer_id", customerId);

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .single();
  if (profileRow) {
    await clearUsageAlertsForUser(profileRow.id);
  }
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
      if (session.subscription && typeof session.subscription === "string") {
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription,
        );
        await syncSubscription(subscription);
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.created": {
      await syncSubscription(event.data.object as Stripe.Subscription);
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId =
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id;
      if (isSupabaseServiceConfigured()) {
        const freeTier = getTierById("developer");
        const supabase = createServiceClient();
        await supabase
          .from("profiles")
          .update({
            stripe_subscription_id: null,
            subscription_tier: "developer",
            billing_interval: null,
            subscription_status: "canceled",
            included_credits: freeTier.creditsPerMonth,
            credits_used_this_period: 0,
            churned_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_customer_id", customerId);
      }
      break;
    }
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionRef =
        invoice.parent?.subscription_details?.subscription;
      const subscriptionId =
        typeof subscriptionRef === "string"
          ? subscriptionRef
          : subscriptionRef?.id;

      if (subscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        if (isSupabaseServiceConfigured()) {
          const supabase = createServiceClient();
          const customerId =
            typeof subscription.customer === "string"
              ? subscription.customer
              : subscription.customer.id;
          await supabase
            .from("profiles")
            .update({ credits_used_this_period: 0 })
            .eq("stripe_customer_id", customerId);
          const { data: profileRow } = await supabase
            .from("profiles")
            .select("id")
            .eq("stripe_customer_id", customerId)
            .single();
          if (profileRow) {
            await clearUsageAlertsForUser(profileRow.id);
          }
        }
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
