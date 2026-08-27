import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchIsAdmin } from "@/lib/auth/admin";

export async function requireAdminPage(returnPath: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=config");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnPath)}`);
  }

  const isAdmin = await fetchIsAdmin(supabase, user.id);
  if (!isAdmin) {
    redirect("/dashboard");
  }
}
