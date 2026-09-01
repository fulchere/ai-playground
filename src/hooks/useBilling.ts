"use client";

import { useCallback, useEffect, useState } from "react";
import type { AccountType } from "@/lib/pricing";

export type BillingUsage = {
  email: string | null;
  createdAt: string | null;
  accountType: AccountType;
  accountLabel: string;
  creditBalance: number;
  freeCreditsRemaining: number;
  creditsAvailable: number;
  creditsIncluded: number;
  usagePercent: number;
  alert: string | null;
  trustStatus: string;
  trustBlockReason: string | null;
  hasBillingAccount: boolean;
  stripeConfigured: boolean;
  autoRefillEnabled: boolean;
  recentUsage: Array<{ operation: string; credits: number; created_at: string }>;
};

export function useBilling() {
  const [usage, setUsage] = useState<BillingUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/usage");
      if (!res.ok) {
        setError("Failed to load billing");
        return;
      }
      setUsage(await res.json());
    } catch {
      setError("Failed to load billing");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { usage, loading, error, refresh };
}
