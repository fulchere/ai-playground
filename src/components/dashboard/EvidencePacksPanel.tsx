"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type PackRow = {
  id: string;
  status: string;
  url: string;
  createdAt: string;
  verifyUrl: string;
  archiveAvailable: boolean;
  archiveUrl: string | null;
  certificateUrl: string | null;
  binariesPurgedAt: string | null;
};

function truncateUrl(url: string, max = 48): string {
  if (url.length <= max) return url;
  return `${url.slice(0, max - 1)}…`;
}

export function EvidencePacksPanel() {
  const [packs, setPacks] = useState<PackRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/evidence-packs")
      .then(async (r) => {
        if (r.status === 401) return null;
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        if (data?.packs) setPacks(data.packs);
        else setPacks([]);
      })
      .catch(() => setError("Could not load evidence packs"));
  }, []);

  if (error) {
    return (
      <div className="mt-8 border border-border bg-card p-6">
        <h2 className="font-semibold">Evidence packs</h2>
        <p className="mt-2 text-sm text-muted">{error}</p>
      </div>
    );
  }

  if (packs === null) {
    return (
      <div className="mt-8 border border-border bg-card p-6">
        <h2 className="font-semibold">Evidence packs</h2>
        <p className="mt-2 text-sm text-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="mt-8 border border-border bg-card p-6">
      <h2 className="font-semibold">Evidence packs</h2>
      {packs.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          Create packs via API or{" "}
          <Link href="/docs?playground=evidence" className="text-accent hover:underline">
            docs playground
          </Link>{" "}
          (10 credits).
        </p>
      ) : (
        <ul className="mt-4 space-y-2 text-sm">
          {packs.map((p) => (
            <li
              key={p.id}
              className="flex flex-col gap-2 border-b border-border/50 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-mono text-xs text-muted">{p.id}</p>
                <p className="truncate" title={p.url}>
                  {truncateUrl(p.url)}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {p.status}
                  {p.binariesPurgedAt ? " · binaries expired" : ""} ·{" "}
                  {new Date(p.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3 text-xs">
                <a
                  href={p.verifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent hover:underline"
                >
                  Verify
                </a>
                {p.certificateUrl ? (
                  <a
                    href={p.certificateUrl}
                    className="text-accent hover:underline"
                  >
                    Certificate
                  </a>
                ) : null}
                {p.archiveAvailable && p.archiveUrl ? (
                  <a
                    href={p.archiveUrl}
                    className="text-accent hover:underline"
                  >
                    ZIP
                  </a>
                ) : (
                  <span className="text-muted" title="Archive purged after retention">
                    ZIP unavailable
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
