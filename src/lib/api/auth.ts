import { hashApiKey, isValidKeyFormat } from "@/lib/api-keys";
import {
  ACCOUNT_ENTITLEMENTS,
  getAvailableCredits,
  type AccountType,
  type OperationType,
} from "@/lib/pricing";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export type ApiAuthContext = {
  userId: string;
  apiKeyId: string | null;
  accountType: AccountType;
  watermark: boolean;
  stripeCustomerId: string | null;
  creditBalance: number;
  freeCreditsRemaining: number;
  availableCredits: number;
  autoRefillEnabled: boolean;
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
      "account_type, stripe_customer_id, credit_balance, free_credits_remaining, auto_refill_enabled",
    )
    .eq("id", keyRow.user_id)
    .single();

  if (!profile) return null;

  await supabase
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", keyRow.id);

  const accountType = (profile.account_type ?? "free") as AccountType;
  const entitlements = ACCOUNT_ENTITLEMENTS[accountType];

  return {
    userId: keyRow.user_id,
    apiKeyId: keyRow.id,
    accountType,
    watermark: entitlements.watermark,
    stripeCustomerId: profile.stripe_customer_id,
    creditBalance: Number(profile.credit_balance ?? 0),
    freeCreditsRemaining: Number(profile.free_credits_remaining ?? 0),
    availableCredits: getAvailableCredits({
      credit_balance: Number(profile.credit_balance ?? 0),
      free_credits_remaining: Number(profile.free_credits_remaining ?? 0),
      account_type: accountType,
    }),
    autoRefillEnabled: Boolean(profile.auto_refill_enabled),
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
