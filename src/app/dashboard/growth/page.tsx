import Link from "next/link";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/auth/require-admin-page";
import { getPublicStats } from "@/lib/stats/public-stats";

export const instant = false;

export default async function GrowthDashboardPage() {
  await connection();
  await requireAdminPage("/dashboard/growth");
  const stats = await getPublicStats();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Growth metrics</h1>
        <Link href="/dashboard" className="text-sm text-accent hover:underline">
          ← Dashboard
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted">
        Funnel events tracked via Vercel Analytics. Connect PostHog for deeper analysis.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <MetricCard label="Total API calls" value={stats.totalCalls.toLocaleString()} />
        <MetricCard label="Active devs (30d)" value={stats.activeDevs30d.toLocaleString()} />
        <MetricCard label="Badge impressions" value={stats.badgeImpressions.toLocaleString()} />
        <MetricCard label="Updated" value={new Date(stats.updatedAt).toLocaleString()} />
      </div>
      <section className="mt-12">
        <h2 className="font-semibold">Target funnels</h2>
        <ul className="mt-4 space-y-2 text-sm text-muted">
          <li>badge_landing_view → badge_click → signup_completed</li>
          <li>docs_playground_run → docs_signup_click → signup_completed</li>
          <li>referral_link_copied → signup_completed (via /r/[code])</li>
          <li>share_result_created → signup_completed</li>
        </ul>
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-card p-6">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold font-mono">{value}</p>
    </div>
  );
}
