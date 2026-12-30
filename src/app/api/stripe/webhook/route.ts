import { NextResponse } from "next/server";
import Stripe from "stripe";
import { type CreditPackId } from "@/lib/pricing";
import {
  markEvidenceSubscriptionCanceled,
  resolveEvidencePlanFromMetadata,
  resolveEvidencePlanFromPriceId,
  upsertEvidenceSubscription,
  type EvidenceSubscriptionStatus,
} from "@/lib/evidence/entitlements";
import { isEvidencePlanId } from "@/lib/evidence/plans";
import { createServiceClient, isDbConfigured } from "@/lib/db/service";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { grantPackCredits } from "@/lib/stripe/auto-refill";
import { clearUsageAlertsForUser } from "@/lib/alerts/usage-alerts";

async function resolveUserId(
  metadata: Stripe.Metadata | null,
  customerId: string | null,
): Promise<string | null> {
  if (metadata?.user_id) return metadata.user_id;
  if (metadata?.supabase_user_id) return metadata.supabase_user_id; // legacy sessions

  if (!isDbConfigured() || !customerId) return null;
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return data?.id ?? null;
}

function mapStripeSubStatus(
  status: Stripe.Subscription.Status,
): EvidenceSubscriptionStatus {
  switch (status) {
    case "active":
      return "active";
    case "past_due":
      return "past_due";
    case "canceled":
    case "unpaid":
      return "canceled";
    case "trialing":
      return "trialing";
    default:
      return "incomplete";
  }
}

function periodBounds(subscription: Stripe.Subscription): {
  start: string | null;
  end: string | null;
} {
  const item = subscription.items.data[0];
  const start =
    item && "current_period_start" in item
      ? Number((item as { current_period_start?: number }).current_period_start)
      : "current_period_start" in subscription
        ? Number(
            (subscription as { current_period_start?: number })
              .current_period_start,
          )
        : NaN;
  const end =
    item && "current_period_end" in item
      ? Number((item as { current_period_end?: number }).current_period_end)
      : "current_period_end" in subscription
        ? Number(
            (subscription as { current_period_end?: number }).current_period_end,
          )
        : NaN;
  return {
    start: Number.isFinite(start)
      ? new Date(start * 1000).toISOString()
      : null,
    end: Number.isFinite(end) ? new Date(end * 1000).toISOString() : null,
  };
}

async function syncEvidenceSubscription(
  subscription: Stripe.Subscription,
): Promise<void> {
  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const userId = await resolveUserId(subscription.metadata, customerId);
  if (!userId) return;

  const priceId = subscription.items.data[0]?.price?.id ?? "";
  const planFromMeta = resolveEvidencePlanFromMetadata(subscription.metadata);
  const planFromPrice = priceId
    ? resolveEvidencePlanFromPriceId(priceId)
    : null;
  const plan = planFromMeta ?? planFromPrice;

  const isEvidence =
    subscription.metadata?.type === "evidence_addon" ||
    Boolean(plan) ||
    Boolean(subscription.metadata?.evidence_plan);

  if (!isEvidence || !plan || !isEvidencePlanId(plan)) {
    return;
  }

  const { start, end } = periodBounds(subscription);
  await upsertEvidenceSubscription({
    userId,
    plan,
    stripeSubscriptionId: subscription.id,
    stripePriceId: priceId,
    status: mapStripeSubStatus(subscription.status),
    periodStart: start,
    periodEnd: end,
  });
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
      if (session.mode === "subscription") {
        if (
          session.metadata?.type === "evidence_addon" ||
          session.metadata?.evidence_plan
        ) {
          const subId =
            typeof session.subscription === "string"
              ? session.subscription
              : session.subscription?.id;
          if (subId) {
            const subscription = await stripe.subscriptions.retrieve(subId);
            await syncEvidenceSubscription(subscription);
          }
        }
        break;
      }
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
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      await syncEvidenceSubscription(subscription);
      break;
    }
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      const subRef =
        "subscription" in invoice
          ? (invoice as { subscription?: string | { id: string } | null })
              .subscription
          : null;
      const subId =
        typeof subRef === "string" ? subRef : subRef?.id ?? null;
      if (!subId) break;
      const subscription = await stripe.subscriptions.retrieve(subId);
      if (
        subscription.metadata?.type === "evidence_addon" ||
        subscription.metadata?.evidence_plan
      ) {
        const { start, end } = periodBounds(subscription);
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;
        const userId = await resolveUserId(subscription.metadata, customerId);
        const priceId = subscription.items.data[0]?.price?.id ?? "";
        const plan =
          resolveEvidencePlanFromMetadata(subscription.metadata) ??
          (priceId ? resolveEvidencePlanFromPriceId(priceId) : null);
        if (userId && plan) {
          await upsertEvidenceSubscription({
            userId,
            plan,
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            status: mapStripeSubStatus(subscription.status),
            periodStart: start,
            periodEnd: end,
            resetUsage: true,
          });
        }
      }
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
      const userId = pi.metadata.user_id ?? pi.metadata.supabase_user_id;
      if (!userId || !isDbConfigured()) break;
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
      if (!isDbConfigured()) break;
      const supabase = createServiceClient();
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, included_credits, credits_used_this_period")
        .eq("stripe_customer_id", customerId)
        .maybeSingle();
      if (!profile) break;

      const isEvidence =
        subscription.metadata?.type === "evidence_addon" ||
        Boolean(subscription.metadata?.evidence_plan) ||
        Boolean(
          resolveEvidencePlanFromPriceId(
            subscription.items.data[0]?.price?.id ?? "",
          ),
        );

      if (isEvidence) {
        await markEvidenceSubscriptionCanceled(profile.id);
        break;
      }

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
          free_credits_remaining: 0,
          churned_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
