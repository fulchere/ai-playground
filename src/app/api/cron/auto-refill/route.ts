import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { maybeTriggerAutoRefill } from "@/lib/stripe/auto-refill";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = createServiceClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, credit_balance")
    .eq("auto_refill_enabled", true)
    .eq("account_type", "paid")
    .lt("credit_balance", 500);

  let triggered = 0;
  for (const profile of profiles ?? []) {
    await maybeTriggerAutoRefill(profile.id);
    triggered++;
  }

  return NextResponse.json({ ok: true, triggered });
}
