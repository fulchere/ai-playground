import Link from "next/link";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/require-admin-page";
import { AdminUserPanel } from "@/components/dashboard/AdminUserPanel";
import { AdminFraudPanel } from "@/components/dashboard/AdminFraudPanel";

export const instant = false;

export default async function AdminDashboardPage() {
  await connection();
  await requireAdminPage("/dashboard/admin");

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin</h1>
        <Link href="/dashboard" className="text-sm text-accent hover:underline">
          ← Dashboard
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted">
        User management, fraud monitoring, and admin access for ops dashboards.
      </p>
      <AdminUserPanel />
      <AdminFraudPanel />
      <nav className="mt-10 flex flex-wrap gap-4 text-sm">
        <Link href="/dashboard/pseo" className="text-accent hover:underline">
          pSEO ops →
        </Link>
        <Link href="/dashboard/growth" className="text-accent hover:underline">
          Growth metrics →
        </Link>
      </nav>
    </div>
  );
}
