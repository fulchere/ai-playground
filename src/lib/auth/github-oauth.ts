import { createClient } from "@/lib/supabase/client";

export async function signInWithGitHub(next = "/dashboard") {
  const supabase = createClient();
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  return supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo,
      queryParams: { prompt: "select_account" },
    },
  });
}
