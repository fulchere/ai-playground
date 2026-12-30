import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/db/service";
import { createServiceClient } from "@/lib/db/service";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/session";
import { fetchIsAdmin } from "@/lib/auth/admin";

export async function requireSessionUser(): Promise<
  | { error: NextResponse }
  | { supabase: ReturnType<typeof createServiceClient>; user: CurrentUser }
> {
  if (!isDbConfigured() || !process.env.SESSION_SECRET?.trim()) {
    return {
      error: NextResponse.json(
        { error: "Auth not configured" },
        { status: 503 },
      ),
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { supabase: createServiceClient(), user };
}

export async function requireSessionAdmin() {
  const session = await requireSessionUser();
  if ("error" in session) return session;

  const isAdmin = await fetchIsAdmin(session.supabase, session.user.id);
  if (!isAdmin) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return session;
}
