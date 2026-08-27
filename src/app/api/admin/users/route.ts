import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  isSupabaseServiceConfigured,
  createServiceClient,
} from "@/lib/supabase/service";
import {
  listAdminProfiles,
  listRecentProfiles,
  searchProfilesForAdmin,
} from "@/lib/auth/admin-users";

export async function GET(request: Request) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const adminsOnly = searchParams.get("admins") === "1";

  try {
    const service = createServiceClient();
    let users;
    if (q) {
      users = await searchProfilesForAdmin(service, q);
    } else if (adminsOnly) {
      users = await listAdminProfiles(service);
    } else {
      users = await listRecentProfiles(service);
    }
    return NextResponse.json({ users });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
