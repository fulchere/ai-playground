import { PseoGscShell, PseoStatsShell } from "@/components/dashboard/PseoDashboardShell";

export default function PseoLoading() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">pSEO ops</h1>
      <p className="mt-2 text-sm text-muted">
        Pilot gate: ≥70% indexation, ≥1.5% CTR informational, ≥2.5% CTR commercial
      </p>
      <PseoStatsShell pending />
      <PseoGscShell pending />
    </>
  );
}
