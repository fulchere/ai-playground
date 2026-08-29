import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";

import { NEW_KEY_FLASH_COOKIE } from "@/lib/api-keys/constants";

export async function GET() {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const cookieStore = await cookies();
  const key = cookieStore.get(NEW_KEY_FLASH_COOKIE)?.value;
  if (!key) {
    return NextResponse.json({ key: null });
  }

  const response = NextResponse.json({ key });
  response.cookies.delete(NEW_KEY_FLASH_COOKIE);
  return response;
}
