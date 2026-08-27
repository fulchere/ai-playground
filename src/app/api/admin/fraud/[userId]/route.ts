import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { unblockUser } from "@/lib/trust/signup-trust";

type RouteContext = { params: Promise<{ userId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { userId } = await context.params;
  const body = (await request.json()) as {
    action?: "unblock" | "confirm_block";
    note?: string;
  };

  if (!body.action) {
    return NextResponse.json({ error: "action required" }, { status: 400 });
  }

  try {
    const service = createServiceClient();

    if (body.action === "unblock") {
      await unblockUser(service, userId, body.note);
      const { data: profile } = await service
        .from("profiles")
        .select(
          "id, email, trust_status, trust_block_reason, included_credits, github_username, signup_ip",
        )
        .eq("id", userId)
        .single();
      return NextResponse.json({ ok: true, profile });
    }

    if (body.action === "confirm_block") {
      const { data: latest } = await service
        .from("signup_trust_checks")
        .select("id")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latest) {
        await service
          .from("signup_trust_checks")
          .update({
            reviewed_at: new Date().toISOString(),
            review_note: body.note ?? "Block confirmed by admin",
          })
          .eq("id", latest.id);
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
