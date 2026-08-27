import type { SupabaseClient } from "@supabase/supabase-js";

export const ADMIN_ROUTE_PREFIXES = [
  "/dashboard/admin",
  "/dashboard/pseo",
  "/dashboard/growth",
];

export function isAdminRoute(pathname: string): boolean {
  return ADMIN_ROUTE_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Comma-separated allowlist from env (checked on each login). */
export function getAdminAllowlistEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS?.trim();
  if (!raw) return ["fulchere@msu.edu", "fulcherethan@gmail.com"];
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Optional UUID allowlist for hardcoded admin without email match. */
export function getAdminAllowlistUserIds(): string[] {
  const raw = process.env.ADMIN_USER_IDS?.trim();
  if (!raw) return [];
  return raw.split(",").map((id) => id.trim()).filter(Boolean);
}

export function isEmailAdminEligible(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return getAdminAllowlistEmails().includes(normalized);
}

export function isUserIdAdminEligible(userId: string): boolean {
  return getAdminAllowlistUserIds().includes(userId);
}

export function isProfileAdmin(profile: { is_admin?: boolean | null } | null): boolean {
  return profile?.is_admin === true;
}

/** Grant is_admin when email or user id matches server allowlist (service role only). */
export async function grantAdminIfEligible(
  service: SupabaseClient,
  userId: string,
  email: string | null | undefined,
): Promise<boolean> {
  const eligible =
    isUserIdAdminEligible(userId) || isEmailAdminEligible(email);
  if (!eligible) return false;

  const { error } = await service
    .from("profiles")
    .update({ is_admin: true })
    .eq("id", userId);

  return !error;
}

export async function fetchIsAdmin(
  supabase: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", userId)
    .maybeSingle();
  return isProfileAdmin(data);
}
