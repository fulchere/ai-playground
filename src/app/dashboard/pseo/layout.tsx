import { AdminShell } from "@/components/dashboard/AdminShell";

export default function PseoLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
