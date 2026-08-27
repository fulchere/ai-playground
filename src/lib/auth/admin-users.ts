import type { SupabaseClient } from "@supabase/supabase-js";

export type AdminUserRow = {
  id: string;
  email: string | null;
  referral_code: string | null;
  is_admin: boolean;
  subscription_tier: string;
  created_at: string;
  last_active_at: string | null;
  trust_status: string;
  trust_block_reason: string | null;
  github_username: string | null;
  signup_ip: string | null;
  included_credits: number;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function escapeIlike(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

export async function searchProfilesForAdmin(
  service: SupabaseClient,
  query: string,
  limit = 25,
): Promise<AdminUserRow[]> {
  const q = query.trim();
  if (!q) return [];

  let builder = service
    .from("profiles")
    .select(
      "id, email, referral_code, is_admin, subscription_tier, created_at, last_active_at, trust_status, trust_block_reason, github_username, signup_ip, included_credits",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (UUID_RE.test(q)) {
    builder = builder.eq("id", q);
  } else if (q.startsWith("FK-") || q.startsWith("fk-")) {
    builder = builder.ilike("referral_code", q);
  } else {
    const pattern = `%${escapeIlike(q)}%`;
    builder = builder.or(
      `email.ilike.${pattern},referral_code.ilike.${pattern}`,
    );
  }

  const { data, error } = await builder;
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminUserRow[];
}

export async function setProfileAdmin(
  service: SupabaseClient,
  userId: string,
  isAdmin: boolean,
): Promise<AdminUserRow | null> {
  const { data, error } = await service
    .from("profiles")
    .update({ is_admin: isAdmin })
    .eq("id", userId)
    .select(
      "id, email, referral_code, is_admin, subscription_tier, created_at, last_active_at, trust_status, trust_block_reason, github_username, signup_ip, included_credits",
    )
    .single();

  if (error) throw new Error(error.message);
  return data as AdminUserRow;
}

export async function listAdminProfiles(
  service: SupabaseClient,
  limit = 50,
): Promise<AdminUserRow[]> {
  const { data, error } = await service
    .from("profiles")
    .select(
      "id, email, referral_code, is_admin, subscription_tier, created_at, last_active_at, trust_status, trust_block_reason, github_username, signup_ip, included_credits",
    )
    .eq("is_admin", true)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as AdminUserRow[];
}

/** Recent profiles for the default Users table (admins + everyone else). */
export async function listRecentProfiles(
  service: SupabaseClient,
  limit = 100,
): Promise<AdminUserRow[]> {
  const { data, error } = await service
    .from("profiles")
    .select(
      "id, email, referral_code, is_admin, subscription_tier, created_at, last_active_at, trust_status, trust_block_reason, github_username, signup_ip, included_credits",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as AdminUserRow[];
}
