import { hashApiKey, isPublishableKey, isValidKeyFormat } from "@/lib/api-keys";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import type { TierId } from "@/lib/pricing";
import type { OperationType } from "@/lib/pricing";

export type ApiAuthContext = {
  userId: string;
  apiKeyId: string | null;
  tierId: TierId;
  watermark: boolean;
  stripeCustomerId: string | null;
  creditsUsed: number;
  includedCredits: number;
  keyType: "secret" | "publishable";
  allowedOrigins: string[];
  publishableScopes?: OperationType[];
};

export async function authenticateApiKey(
  apiKey: string | null,
  options?: { origin?: string | null; operation?: OperationType },
): Promise<ApiAuthContext | null> {
  if (!apiKey || !isValidKeyFormat(apiKey)) return null;
  if (!isSupabaseServiceConfigured()) return null;

  const hash = hashApiKey(apiKey);
  const supabase = createServiceClient();

  const { data: keyRow } = await supabase
    .from("api_keys")
    .select("id, user_id, revoked_at, key_type, allowed_origins")
    .eq("key_hash", hash)
    .is("revoked_at", null)
    .single();

  if (!keyRow) return null;

  const keyType = (keyRow.key_type ?? "secret") as "secret" | "publishable";
  const allowedOrigins = (keyRow.allowed_origins ?? []) as string[];

  if (keyType === "publishable") {
    const op = options?.operation;
    if (op && op !== "linkPreview") return null;
    const origin = options?.origin;
    if (allowedOrigins.length > 0 && origin) {
      const allowed = allowedOrigins.some(
        (o) => origin === o || origin.endsWith(o.replace(/^\*\./, ".")),
      );
      if (!allowed) return null;
    }
  }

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
    keyType,
    allowedOrigins,
    publishableScopes: keyType === "publishable" ? ["linkPreview"] : undefined,
  };
}

export function extractApiKey(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return request.headers.get("x-api-key");
}
