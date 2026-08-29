import { AdminUsersShell } from "@/components/dashboard/AdminUsersShell";

export default function AdminUsersLoading() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
      <p className="mt-2 text-sm text-muted">
        Search accounts, grant admin, and manage access.
      </p>
      <AdminUsersShell pending />
    </>
  );
}
