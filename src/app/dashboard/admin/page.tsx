import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/require-admin-page";
import { AdminUserPanel } from "@/components/dashboard/AdminUserPanel";

export const instant = false;

export default async function AdminUsersPage() {
  await connection();
  await requireAdminPage("/dashboard/admin");

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
      <p className="mt-2 text-sm text-muted">
        Search accounts, grant admin, and manage access.
      </p>
      <AdminUserPanel />
    </>
  );
}
