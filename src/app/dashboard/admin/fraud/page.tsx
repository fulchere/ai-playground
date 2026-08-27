import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/require-admin-page";
import { AdminFraudPanel } from "@/components/dashboard/AdminFraudPanel";

export const instant = false;

export default async function AdminFraudPage() {
  await connection();
  await requireAdminPage("/dashboard/admin/fraud");

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Fraud log</h1>
      <p className="mt-2 text-sm text-muted">
        Blocked signups, trust signals, and review actions.
      </p>
      <AdminFraudPanel />
    </>
  );
}
