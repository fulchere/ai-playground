"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { trackGrowthEvent } from "@/lib/analytics/events";

export function ReferralWidget() {
  const [code, setCode] = useState<string | null>(null);
  const [stats, setStats] = useState({ pending: 0, granted: 0 });
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/referral"),
      fetch("/api/dashboard/admin"),
    ])
      .then(async ([refRes, adminRes]) => {
        if (refRes.ok) {
          const data = await refRes.json();
          setCode(data.referralCode);
          setStats({ pending: data.pending ?? 0, granted: data.granted ?? 0 });
        }
        if (adminRes.ok) {
          const admin = await adminRes.json();
          setIsAdmin(admin.isAdmin === true);
        }
      })
      .catch(() => null);
  }, []);

  if (!code) return null;

  const link = `${window.location.origin}/r/${code}`;

  return (
    <div className="mt-8 border border-border bg-card p-6">
      <h2 className="font-semibold">Refer friends, earn credits</h2>
      <p className="mt-2 text-sm text-muted">
        Share your link. Referees get +250 credits; you get +1000 after their first API call.
      </p>
      <code className="mt-4 block break-all border border-border bg-background p-3 font-mono text-xs">
        {link}
      </code>
      <button
        type="button"
        className="mt-3 text-sm text-accent hover:underline"
        onClick={() => {
          void navigator.clipboard.writeText(link);
          trackGrowthEvent("referral_link_copied");
        }}
      >
        Copy referral link
      </button>
      <p className="mt-4 text-xs text-muted">
        Pending: {stats.pending} · Granted: {stats.granted}
      </p>
      {isAdmin ? (
        <div className="mt-3 flex flex-wrap gap-3 text-xs">
          <Link href="/dashboard/admin" className="text-accent hover:underline">
            Admin →
          </Link>
          <Link href="/dashboard/admin#fraud-log" className="text-accent hover:underline">
            Fraud log →
          </Link>
          <Link href="/dashboard/growth" className="text-accent hover:underline">
            Growth metrics →
          </Link>
          <Link href="/dashboard/pseo" className="text-accent hover:underline">
            pSEO ops →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
