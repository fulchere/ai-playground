import { createHmac, timingSafeEqual } from "crypto";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

function getSecret(): string | null {
  return process.env.UNSUBSCRIBE_SECRET?.trim() ?? null;
}

export function generateUnsubscribeToken(userId: string): string | null {
  const secret = getSecret();
  if (!secret) return null;

  const sig = createHmac("sha256", secret).update(userId).digest("base64url");
  const payload = Buffer.from(userId, "utf8").toString("base64url");
  return `${payload}.${sig}`;
}

export function verifyUnsubscribeToken(token: string): string | null {
  const secret = getSecret();
  if (!secret) return null;

  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  try {
    const userId = Buffer.from(payload, "base64url").toString("utf8");
    const expected = createHmac("sha256", secret)
      .update(userId)
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return userId;
  } catch {
    return null;
  }
}

export function buildUnsubscribeUrl(token: string): string {
  return `${APP_URL}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
}

export async function recordMarketingOptOut(
  userId: string,
  source: "unsubscribe_link" | "one_click_post" | "admin",
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;

  const supabase = createServiceClient();
  await supabase.from("marketing_opt_out").upsert(
    { user_id: userId, source, opted_out_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
}

export async function isMarketingSuppressed(
  userId: string,
  email: string,
): Promise<boolean> {
  if (!isSupabaseServiceConfigured()) return false;

  const supabase = createServiceClient();

  const { data: optOut } = await supabase
    .from("marketing_opt_out")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (optOut) return true;

  const { data: suppressed } = await supabase
    .from("email_suppressions")
    .select("email")
    .eq("email", email)
    .maybeSingle();
  return Boolean(suppressed);
}
