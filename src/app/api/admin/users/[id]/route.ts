import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  isSupabaseServiceConfigured,
  createServiceClient,
} from "@/lib/supabase/service";
import { setProfileAdmin } from "@/lib/auth/admin-users";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const body = (await request.json()) as { isAdmin?: boolean };

  if (typeof body.isAdmin !== "boolean") {
    return NextResponse.json(
      { error: "isAdmin boolean required" },
      { status: 400 },
    );
  }

  if (id === session.user.id && body.isAdmin === false) {
    return NextResponse.json(
      { error: "Cannot revoke your own admin access" },
      { status: 400 },
    );
  }

  try {
    const service = createServiceClient();
    const user = await setProfileAdmin(service, id, body.isAdmin);
    return NextResponse.json({ user });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
