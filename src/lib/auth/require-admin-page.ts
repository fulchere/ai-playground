import { redirect } from "next/navigation";
import { createServiceClient, isDbConfigured } from "@/lib/db/service";
import { getCurrentUser } from "@/lib/auth/session";
import { fetchIsAdmin } from "@/lib/auth/admin";

export async function requireAdminPage(returnPath: string): Promise<void> {
  if (!isDbConfigured() || !process.env.SESSION_SECRET?.trim()) {
    redirect("/login?error=config");
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnPath)}`);
  }

  const isAdmin = await fetchIsAdmin(createServiceClient(), user.id);
  if (!isAdmin) {
    redirect("/dashboard");
  }
}
