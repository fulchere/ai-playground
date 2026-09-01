import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { getPackById, type CreditPackId } from "@/lib/pricing";

export async function maybeTriggerAutoRefill(userId: string): Promise<void> {
  if (!isStripeConfigured() || !isSupabaseServiceConfigured()) return;

  const supabase = createServiceClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "stripe_customer_id, stripe_default_payment_method_id, auto_refill_enabled, auto_refill_pack_id, credit_balance",
    )
    .eq("id", userId)
    .single();

  if (
    !profile?.auto_refill_enabled ||
    !profile.stripe_customer_id ||
    !profile.stripe_default_payment_method_id
  ) {
    return;
  }

  if (Number(profile.credit_balance) >= 500) return;

  const packId = (profile.auto_refill_pack_id ?? "medium") as CreditPackId;
  const pack = getPackById(packId);
  const stripe = getStripe();
  const hourKey = new Date().toISOString().slice(0, 13);

  try {
    await stripe.paymentIntents.create(
      {
        amount: pack.priceUsd * 100,
        currency: "usd",
        customer: profile.stripe_customer_id,
        payment_method: profile.stripe_default_payment_method_id,
        off_session: true,
        confirm: true,
        metadata: {
          type: "auto_refill",
          pack_id: pack.id,
          credits: String(pack.credits),
          supabase_user_id: userId,
        },
      },
      { idempotencyKey: `refill-${userId}-${hourKey}` },
    );
  } catch {
    await supabase
      .from("profiles")
      .update({ auto_refill_enabled: false, updated_at: new Date().toISOString() })
      .eq("id", userId);
  }
}

export async function grantPackCredits(opts: {
  userId: string;
  packId: CreditPackId;
  referenceId: string;
  paymentIntentId?: string;
  checkoutSessionId?: string;
  amountUsdCents: number;
}): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  const pack = getPackById(opts.packId);

  const { data: existing } = await supabase
    .from("credit_purchases")
    .select("id")
    .or(
      [
        opts.checkoutSessionId
          ? `stripe_checkout_session_id.eq.${opts.checkoutSessionId}`
          : null,
        opts.paymentIntentId
          ? `stripe_payment_intent_id.eq.${opts.paymentIntentId}`
          : null,
      ]
        .filter(Boolean)
        .join(","),
    )
    .maybeSingle();

  if (existing) return;

  await supabase.from("credit_purchases").insert({
    user_id: opts.userId,
    stripe_checkout_session_id: opts.checkoutSessionId ?? null,
    stripe_payment_intent_id: opts.paymentIntentId ?? null,
    pack_id: opts.packId,
    amount_usd_cents: opts.amountUsdCents,
    credits_granted: pack.credits,
    status: "completed",
  });

  await supabase.rpc("grant_credits", {
    p_user_id: opts.userId,
    p_amount: pack.credits,
    p_type: opts.referenceId.startsWith("refill-") ? "auto_refill" : "purchase",
    p_reference_id: opts.referenceId,
    p_metadata: { pack_id: opts.packId },
  });

  const { data: customer } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", opts.userId)
    .single();

  if (customer?.stripe_customer_id && opts.paymentIntentId) {
    const stripe = getStripe();
    const pi = await stripe.paymentIntents.retrieve(opts.paymentIntentId);
    const pm =
      typeof pi.payment_method === "string"
        ? pi.payment_method
        : pi.payment_method?.id;
    if (pm) {
      await supabase
        .from("profiles")
        .update({
          stripe_default_payment_method_id: pm,
          account_type: "paid",
          updated_at: new Date().toISOString(),
        })
        .eq("id", opts.userId);
    }
  }
}
