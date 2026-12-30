import {
  createServiceClient,
  isDbConfigured,
} from "@/lib/db/service";
import { isUserTrusted } from "@/lib/trust/signup-trust";

import {
  REFERRAL_SIGNUP_CREDITS,
  REFERRER_ACTIVATION_CREDITS,
} from "@/lib/referral-constants";

export {
  REFERRAL_SIGNUP_CREDITS,
  REFERRER_ACTIVATION_CREDITS,
} from "@/lib/referral-constants";

async function grantReferralCredits(
  userId: string,
  amount: number,
  referenceId: string,
): Promise<void> {
  const supabase = createServiceClient();
  await supabase.rpc("grant_credits", {
    p_user_id: userId,
    p_amount: amount,
    p_type: "referral",
    p_reference_id: referenceId,
    p_metadata: {},
  });
}

export async function applyReferralSignupBonus(refereeId: string): Promise<void> {
  if (!isDbConfigured()) return;
  const supabase = createServiceClient();

  if (!(await isUserTrusted(supabase, refereeId))) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("referred_by")
    .eq("id", refereeId)
    .single();
  if (!profile?.referred_by || profile.referred_by === refereeId) return;

  await grantReferralCredits(
    refereeId,
    REFERRAL_SIGNUP_CREDITS,
    `referral-signup-${refereeId}`,
  );

  await supabase.from("referral_events").upsert(
    {
      referrer_id: profile.referred_by,
      referee_id: refereeId,
      event_type: "signup",
      status: "granted",
      credits_granted: REFERRAL_SIGNUP_CREDITS,
      granted_at: new Date().toISOString(),
    },
    { onConflict: "referrer_id,referee_id,event_type" },
  );
}

export async function handleReferralActivation(refereeId: string): Promise<void> {
  if (!isDbConfigured()) return;
  const supabase = createServiceClient();

  if (!(await isUserTrusted(supabase, refereeId))) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("referred_by")
    .eq("id", refereeId)
    .single();
  if (!profile?.referred_by || profile.referred_by === refereeId) return;

  const { count } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", refereeId);
  if ((count ?? 0) !== 1) return;

  if (!(await isUserTrusted(supabase, profile.referred_by))) {
    await supabase.from("referral_events").upsert(
      {
        referrer_id: profile.referred_by,
        referee_id: refereeId,
        event_type: "activated",
        status: "rejected",
        credits_granted: REFERRER_ACTIVATION_CREDITS,
      },
      { onConflict: "referrer_id,referee_id,event_type" },
    );
    return;
  }

  await supabase.from("referral_events").upsert(
    {
      referrer_id: profile.referred_by,
      referee_id: refereeId,
      event_type: "activated",
      status: "escrow",
      credits_granted: REFERRER_ACTIVATION_CREDITS,
    },
    { onConflict: "referrer_id,referee_id,event_type" },
  );
}

export async function grantEscrowedReferrals(): Promise<number> {
  if (!isDbConfigured()) return 0;
  const supabase = createServiceClient();
  const escrowCutoff = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: events } = await supabase
    .from("referral_events")
    .select("id, referrer_id, referee_id, credits_granted")
    .eq("event_type", "activated")
    .eq("status", "escrow")
    .lte("created_at", escrowCutoff);

  let granted = 0;
  for (const event of events ?? []) {
    const referrerTrusted = await isUserTrusted(supabase, event.referrer_id);
    const refereeTrusted = await isUserTrusted(supabase, event.referee_id);

    if (!referrerTrusted || !refereeTrusted) {
      await supabase
        .from("referral_events")
        .update({ status: "rejected" })
        .eq("id", event.id);
      continue;
    }

    await grantReferralCredits(
      event.referrer_id,
      Number(event.credits_granted),
      `referral-activation-${event.id}`,
    );

    await supabase
      .from("referral_events")
      .update({
        status: "granted",
        granted_at: new Date().toISOString(),
      })
      .eq("id", event.id);
    granted++;
  }
  return granted;
}
