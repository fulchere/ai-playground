import { Suspense } from "react";
import { getPseoDbStats, getJsonIndexableTotal } from "@/lib/pseo/db-stats";

async function PseoDashboardContent() {
  const stats = await getPseoDbStats();

  const segments = Object.entries(stats.byTemplate)
    .filter(([t]) => t !== "hub")
    .map(([name, counts]) => ({
      name,
      submitted: counts.published + counts.noindex,
      published: counts.published,
      noindex: counts.noindex,
    }))
    .sort((a, b) => b.submitted - a.submitted);

  return (
    <>
      <p className="mt-1 text-xs text-muted">
        Data source: {stats.source === "database" ? "Supabase (live)" : "JSON fallback — run npm run pseo:seed"}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Total pages</p>
          <p className="text-2xl font-bold">{stats.totalPages}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Published</p>
          <p className="text-2xl font-bold text-green-500">{stats.published}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Noindex</p>
          <p className="text-2xl font-bold">{stats.noindex}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Page links</p>
          <p className="text-2xl font-bold">{stats.linkCount}</p>
        </div>
      </div>

      {stats.lastUpdated && (
        <p className="mt-4 text-sm text-muted">
          Last updated: {new Date(stats.lastUpdated).toLocaleString()}
        </p>
      )}

      <table className="mt-8 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 text-left">Segment</th>
            <th className="py-2 text-left">Published</th>
            <th className="py-2 text-left">Noindex</th>
            <th className="py-2 text-left">Index rate</th>
            <th className="py-2 text-left">Target</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((s) => (
            <tr key={s.name} className="border-b border-border/50">
              <td className="py-2">{s.name}</td>
              <td className="py-2">{s.published}</td>
              <td className="py-2">{s.noindex}</td>
              <td className="py-2 text-muted">Connect GSC</td>
              <td className="py-2">≥70%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-8 text-sm text-muted">
        Static build indexable URLs: ~{getJsonIndexableTotal()}. Competitors in DB: {stats.competitorCount}. Data points: {stats.dataPointCount}.
      </p>
    </>
  );
}

function PseoDashboardFallback() {
  return (
    <p className="mt-4 text-sm text-muted">Loading live stats from Supabase…</p>
  );
}

export default function PseoMonitoringDashboard() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-bold">pSEO Monitoring</h1>
      <p className="mt-2 text-muted">
        Pilot gate: ≥70% indexation, ≥1.5% CTR informational, ≥2.5% CTR commercial
      </p>
      <Suspense fallback={<PseoDashboardFallback />}>
        <PseoDashboardContent />
      </Suspense>
    </div>
  );
}
