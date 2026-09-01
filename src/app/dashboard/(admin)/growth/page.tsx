import { Suspense } from "react";
import {
  GrowthTopMetrics,
  GrowthTopMetricsShell,
} from "@/components/dashboard/GrowthTopMetrics";
import { GrowthUserChartsLazy } from "@/components/dashboard/GrowthUserChartsLazy";
import { VelocityCandidatesCard } from "@/components/dashboard/VelocityCandidatesCard";
import { VelocityCandidatesShell } from "@/components/dashboard/VelocityCandidatesShell";

export default function GrowthDashboardPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Usage metrics</h1>
      <p className="mt-2 text-sm text-muted">
        Per-API usage, credits, and x402 commerce — plus API key lifecycle,
        signups, visits, and funnel activity.
      </p>
      <Suspense fallback={<GrowthTopMetricsShell pending />}>
        <GrowthTopMetrics />
      </Suspense>

      <Suspense fallback={<VelocityCandidatesShell pending />}>
        <VelocityCandidatesCard />
      </Suspense>

      <GrowthUserChartsLazy />

      <section className="mt-12">
        <h2 className="font-semibold">Target funnels</h2>
        <ul className="mt-4 space-y-2 text-sm text-muted">
          <li>badge_landing_view → badge_click → signup_completed</li>
          <li>docs_playground_run → docs_signup_click → signup_completed</li>
          <li>referral_link_copied → signup_completed (via /r/[code])</li>
          <li>share_result_created → signup_completed</li>
        </ul>
      </section>
    </>
  );
}
