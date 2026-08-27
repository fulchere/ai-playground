import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { isUserTrusted } from "@/lib/trust/signup-trust";

const REFERRAL_SIGNUP_CREDITS = 250;
const REFERRER_ACTIVATION_CREDITS = 1000;

export async function applyReferralSignupBonus(refereeId: string): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();

  if (!(await isUserTrusted(supabase, refereeId))) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("referred_by, included_credits")
    .eq("id", refereeId)
    .single();
  if (!profile?.referred_by || profile.referred_by === refereeId) return;

  await supabase
    .from("profiles")
    .update({
      included_credits: profile.included_credits + REFERRAL_SIGNUP_CREDITS,
    })
    .eq("id", refereeId);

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
  if (!isSupabaseServiceConfigured()) return;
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
  if (!isSupabaseServiceConfigured()) return 0;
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

    const { data: referrer } = await supabase
      .from("profiles")
      .select("included_credits")
      .eq("id", event.referrer_id)
      .single();
    if (!referrer) continue;

    await supabase
      .from("profiles")
      .update({
        included_credits:
          referrer.included_credits + Number(event.credits_granted),
      })
      .eq("id", event.referrer_id);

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
