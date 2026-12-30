"use client";

import { useEffect, useState } from "react";
import { trackGrowthEvent } from "@/lib/analytics/events";
import { REFERRAL_SIGNUP_CREDITS, REFERRER_ACTIVATION_CREDITS } from "@/lib/referral-constants";

export function ReferralWidget() {
  const [code, setCode] = useState<string | null>(null);
  const [stats, setStats] = useState({ pending: 0, granted: 0 });

  useEffect(() => {
    fetch("/api/dashboard/referral")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setCode(data.referralCode);
          setStats({ pending: data.pending ?? 0, granted: data.granted ?? 0 });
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
        Share your link. Referees get +{REFERRAL_SIGNUP_CREDITS.toLocaleString()} credits; you get +
        {REFERRER_ACTIVATION_CREDITS.toLocaleString()} after their first API call.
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
    </div>
  );
}
