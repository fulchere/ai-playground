import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/require-admin-page";
import {
  GrowthTopMetrics,
  GrowthTopMetricsShell,
} from "@/components/dashboard/GrowthTopMetrics";
import { GrowthUserCharts } from "@/components/dashboard/GrowthUserCharts";
import { VelocityCandidatesCard } from "@/components/dashboard/VelocityCandidatesCard";

export const instant = false;

export default async function GrowthDashboardPage() {
  await connection();
  await requireAdminPage("/dashboard/growth");

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Usage metrics</h1>
      <p className="mt-2 text-sm text-muted">
        Per-API usage, credits, and x402 commerce — plus signups, visits, and
        funnel activity.
      </p>
      <Suspense fallback={<GrowthTopMetricsShell pending />}>
        <GrowthTopMetrics />
      </Suspense>

      <VelocityCandidatesCard />

      <GrowthUserCharts />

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
