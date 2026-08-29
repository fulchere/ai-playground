import type { SupabaseClient } from "@supabase/supabase-js";
import { generateApiKey } from "@/lib/api-keys";

export async function createDefaultApiKeyForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<string | null> {
  const { count } = await supabase
    .from("api_keys")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("revoked_at", null);

  if ((count ?? 0) > 0) return null;

  const { key, prefix, hash } = generateApiKey();
  const { error } = await supabase.from("api_keys").insert({
    user_id: userId,
    name: "Default",
    key_prefix: prefix,
    key_hash: hash,
  });

  if (error) return null;
  return key;
}
