import { NextResponse } from "next/server";
import {
  createServiceClient,
  isDbConfigured,
} from "@/lib/db/service";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const user = await getCurrentUser();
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
