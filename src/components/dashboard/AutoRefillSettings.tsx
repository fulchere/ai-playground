"use client";

import { useEffect, useState } from "react";
import {
  AUTO_REFILL_DEFAULT_THRESHOLD,
  type CreditPackId,
} from "@/lib/pricing";

type RefillSettings = {
  autoRefillEnabled: boolean;
  autoRefillThreshold: number;
  autoRefillPackId: CreditPackId;
  hasPaymentMethod: boolean;
};

export function AutoRefillSettings() {
  const [settings, setSettings] = useState<RefillSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard/billing/refill")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setSettings(data))
      .catch(() => null);
  }, []);

  async function save(enabled: boolean) {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/billing/refill", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoRefillEnabled: enabled }),
      });
      const data = (await res.json()) as RefillSettings;
      setSettings(data);
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return null;

  return (
    <div className="mt-6 border border-border bg-card p-6">
      <h2 className="font-semibold">Auto-refill</h2>
      <p className="mt-2 text-sm text-muted">
        When your prepaid balance drops below {AUTO_REFILL_DEFAULT_THRESHOLD} credits,
        we&apos;ll charge $10 for 6,000 credits automatically.
      </p>
      {!settings.hasPaymentMethod && (
        <p className="mt-2 text-sm text-amber-600">
          Buy credits once to save a payment method for auto-refill.
        </p>
      )}
      <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={settings.autoRefillEnabled}
          disabled={saving || !settings.hasPaymentMethod}
          onChange={(e) => save(e.target.checked)}
          className="h-4 w-4"
        />
        Enable auto-refill
      </label>
    </div>
  );
}
