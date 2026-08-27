import { NextResponse } from "next/server";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const ip = getClientIp(request);
  const { allowed } = await checkIpRateLimit("ref-cookie", ip, 20, 60 * 60);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { code } = await params;
  const response = NextResponse.redirect(
    new URL(
      `/signup?ref=${encodeURIComponent(code)}`,
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    ),
  );
  response.cookies.set("fk_ref", code, {
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60,
    path: "/",
    sameSite: "lax",
  });
  return response;
}
