import { AdminShell } from "@/components/dashboard/AdminShell";

export const prefetch = "partial";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
