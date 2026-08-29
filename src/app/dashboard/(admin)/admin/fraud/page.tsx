import { AdminFraudPanel } from "@/components/dashboard/AdminFraudPanel";

export default function AdminFraudPage() {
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
