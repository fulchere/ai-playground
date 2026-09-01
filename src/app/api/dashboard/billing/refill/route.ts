import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import { createServiceClient } from "@/lib/supabase/service";
import {
  AUTO_REFILL_DEFAULT_PACK_ID,
  AUTO_REFILL_DEFAULT_THRESHOLD,
} from "@/lib/pricing";

export async function GET() {
  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select(
      "auto_refill_enabled, auto_refill_threshold, auto_refill_pack_id, stripe_default_payment_method_id",
    )
    .eq("id", auth.user.id)
    .single();

  return NextResponse.json({
    autoRefillEnabled: Boolean(profile?.auto_refill_enabled),
    autoRefillThreshold: Number(
      profile?.auto_refill_threshold ?? AUTO_REFILL_DEFAULT_THRESHOLD,
    ),
    autoRefillPackId: profile?.auto_refill_pack_id ?? AUTO_REFILL_DEFAULT_PACK_ID,
    hasPaymentMethod: Boolean(profile?.stripe_default_payment_method_id),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as { autoRefillEnabled?: boolean };
  if (typeof body.autoRefillEnabled !== "boolean") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("stripe_default_payment_method_id")
    .eq("id", auth.user.id)
    .single();

  if (body.autoRefillEnabled && !profile?.stripe_default_payment_method_id) {
    return NextResponse.json(
      { error: "Add a payment method by purchasing credits first." },
      { status: 400 },
    );
  }

  await createServiceClient()
    .from("profiles")
    .update({
      auto_refill_enabled: body.autoRefillEnabled,
      updated_at: new Date().toISOString(),
    })
    .eq("id", auth.user.id);

  return GET();
}
