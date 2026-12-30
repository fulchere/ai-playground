import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/db/service";
import { getCurrentUser } from "@/lib/auth/session";

export async function GET() {
  const configured =
    isDbConfigured() && Boolean(process.env.SESSION_SECRET?.trim());
  const user = configured ? await getCurrentUser() : null;
  return NextResponse.json({
    configured,
    serviceConfigured: configured,
    user: user
      ? {
          id: user.id,
          email: user.email,
          githubId: user.githubId,
          githubUsername: user.githubUsername,
          isAdmin: user.isAdmin,
        }
      : null,
  });
}
