import { NextResponse } from "next/server";
import { generateApiKey } from "@/lib/api-keys";
import { requireSessionUser } from "@/lib/auth/session-api";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

async function isAccountBlocked(userId: string): Promise<boolean> {
  if (!isSupabaseServiceConfigured()) return false;
  const service = createServiceClient();
  const { data } = await service
    .from("profiles")
    .select("trust_status")
    .eq("id", userId)
    .single();
  return data?.trust_status === "blocked";
}

export async function GET() {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const { supabase, user } = session;

  const { data: keys } = await supabase
    .from("api_keys")
    .select("id, name, key_prefix, created_at, last_used_at, revoked_at")
    .eq("user_id", user.id)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });

  return NextResponse.json({ keys: keys ?? [] });
}

export async function POST(request: Request) {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const { supabase, user } = session;

  if (await isAccountBlocked(user.id)) {
    return NextResponse.json(
      { error: "Account is under review" },
      { status: 403 },
    );
  }

  const body = (await request.json()) as { name?: string };
  const { key, prefix, hash } = generateApiKey();

  const { data, error } = await supabase
    .from("api_keys")
    .insert({
      user_id: user.id,
      name: body.name ?? "Default",
      key_prefix: prefix,
      key_hash: hash,
    })
    .select("id, name, key_prefix, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ key, ...data });
}
