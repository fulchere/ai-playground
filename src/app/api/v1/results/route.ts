import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export async function POST(request: Request) {
  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = (await request.json()) as {
    tool?: string;
    mime?: string;
    data?: string;
    userId?: string;
  };

  if (!body.tool || !body.mime || !body.data) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const slug = randomBytes(6).toString("base64url");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const supabase = createServiceClient();

  await supabase.from("playground_results").insert({
    slug,
    tool: body.tool,
    mime: body.mime,
    storage_path: body.data,
    user_id: body.userId ?? null,
    expires_at: expiresAt,
  });

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
  return NextResponse.json({
    shareUrl: `${base}/results/${slug}`,
    slug,
    expiresAt,
  });
}
