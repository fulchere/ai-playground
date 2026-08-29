import { AdminUserPanel } from "@/components/dashboard/AdminUserPanel";

export default function AdminUsersPage() {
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
