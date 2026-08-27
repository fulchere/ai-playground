import { AdminShell } from "@/components/dashboard/AdminShell";

export default function GrowthLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
