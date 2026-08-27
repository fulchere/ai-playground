import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import { fetchIsAdmin } from "@/lib/auth/admin";

export async function GET() {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const isAdmin = await fetchIsAdmin(session.supabase, session.user.id);
  return NextResponse.json({ isAdmin });
}
