import "server-only";

import { cookies, headers } from "next/headers";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  SESSION_COOKIE,
  cookieSecureFromProto,
  readSessionValue,
  sessionCookie,
} from "@/lib/auth/session-cookie";

export type CurrentUser = {
  id: string;
  email: string | null;
  githubId: string | null;
  githubUsername: string | null;
  signupProvider: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
  trustStatus: string | null;
};

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const session = readSessionValue(cookieStore.get(SESSION_COOKIE)?.value);
  return session?.userId ?? null;
}

/** Load the signed-in user (users + profiles) or null. Never throws. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isDatabaseConfigured()) return null;
  const userId = await getSessionUserId();
  if (!userId) return null;
  try {
    const sql = getSql();
    const rows = await sql<
      {
        id: string;
        email: string | null;
        github_id: string | null;
        github_username: string | null;
        signup_provider: string | null;
        email_verified: boolean | null;
        is_admin: boolean | null;
        trust_status: string | null;
      }[]
    >`
      select u.id, u.email, u.github_id, u.github_username, u.signup_provider,
             u.email_verified, p.is_admin, p.trust_status
      from users u
      left join profiles p on p.id = u.id
      where u.id = ${userId}
      limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      githubId: row.github_id,
      githubUsername: row.github_username,
      signupProvider: row.signup_provider,
      emailVerified: Boolean(row.email_verified),
      isAdmin: row.is_admin === true,
      trustStatus: row.trust_status,
    };
  } catch {
    return null;
  }
}

export async function setSession(userId: string): Promise<boolean> {
  const headerStore = await headers();
  const cookie = sessionCookie(userId, headerStore.get("x-forwarded-proto"));
  if (!cookie) return false;
  const cookieStore = await cookies();
  cookieStore.set(cookie.name, cookie.value, cookie.options);
  return true;
}

export async function clearSession(): Promise<void> {
  const headerStore = await headers();
  const cookieStore = await cookies();
  cookieStore.delete({
    name: SESSION_COOKIE,
    path: "/",
    secure: cookieSecureFromProto(headerStore.get("x-forwarded-proto")),
  });
}

export function isAuthConfigured(): boolean {
  return isDatabaseConfigured() && Boolean(process.env.SESSION_SECRET?.trim());
}
