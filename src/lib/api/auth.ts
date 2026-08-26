import { hashApiKey, isValidKeyFormat } from "@/lib/api-keys";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import type { TierId } from "@/lib/pricing";

export type ApiAuthContext = {
  userId: string;
  apiKeyId: string | null;
  tierId: TierId;
  watermark: boolean;
  stripeCustomerId: string | null;
  creditsUsed: number;
  includedCredits: number;
};

export async function authenticateApiKey(
  apiKey: string | null,
): Promise<ApiAuthContext | null> {
  if (!apiKey || !isValidKeyFormat(apiKey)) return null;
  if (!isSupabaseServiceConfigured()) return null;

  const hash = hashApiKey(apiKey);
  const supabase = createServiceClient();

  const { data: keyRow } = await supabase
    .from("api_keys")
    .select("id, user_id, revoked_at")
    .eq("key_hash", hash)
    .is("revoked_at", null)
    .single();

  if (!keyRow) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "subscription_tier, stripe_customer_id, credits_used_this_period, included_credits",
    )
    .eq("id", keyRow.user_id)
    .single();

  if (!profile) return null;

  await supabase
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", keyRow.id);

  const tierId = profile.subscription_tier as TierId;
  const { getTierById } = await import("@/lib/pricing");
  const tier = getTierById(tierId);

  return {
    userId: keyRow.user_id,
    apiKeyId: keyRow.id,
    tierId,
    watermark: tier.watermark,
    stripeCustomerId: profile.stripe_customer_id,
    creditsUsed: Number(profile.credits_used_this_period),
    includedCredits: profile.included_credits,
  };
}

export function extractApiKey(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return request.headers.get("x-api-key");
}
