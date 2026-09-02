import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export async function POST(request: Request) {
  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { attribution?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const attribution =
    typeof body.attribution === "string" ? body.attribution.trim() : "";
  if (!attribution || attribution.length < 3 || attribution.length > 500) {
    return NextResponse.json(
      { error: "attribution must be 3–500 characters" },
      { status: 400 },
    );
  }

  const service = createServiceClient();
  const { error } = await service
    .from("profiles")
    .update({ signup_attribution: attribution })
    .eq("id", user.id)
    .is("signup_attribution", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
