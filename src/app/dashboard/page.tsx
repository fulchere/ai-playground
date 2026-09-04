"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ReferralWidget } from "@/components/dashboard/ReferralWidget";
import { AttributionSurvey } from "@/components/dashboard/AttributionSurvey";
import { WelcomePanel } from "@/components/dashboard/WelcomePanel";
import { AutoRefillSettings } from "@/components/dashboard/AutoRefillSettings";
import { PurchaseHistory } from "@/components/dashboard/PurchaseHistory";
import { EvidencePacksPanel } from "@/components/dashboard/EvidencePacksPanel";
import { EvidencePlanPanel } from "@/components/dashboard/EvidencePlanPanel";
import { CreditPackGrid } from "@/components/pricing/CreditPackGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackGrowthEvent } from "@/lib/analytics/events";
import { welcomeDismissKey } from "@/lib/dashboard/welcome";
import type { AccountType } from "@/lib/pricing";

type ApiKey = {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
};

type UsageData = {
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
  signupAttribution: string | null;
  hasBillingAccount: boolean;
  stripeConfigured: boolean;
  autoRefillEnabled: boolean;
  recentUsage: Array<{ operation: string; credits: number; created_at: string }>;
};

function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function DashboardPage() {
  const router = useRouter();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("Default");
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [isWelcomeFlow, setIsWelcomeFlow] = useState(false);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const forceWelcome = useRef(false);

  const loadData = useCallback(async () => {
    const [keysRes, usageRes] = await Promise.all([
      fetch("/api/keys"),
      fetch("/api/dashboard/usage"),
    ]);
    if (keysRes.status === 401 || usageRes.status === 401) {
      router.replace("/login?next=/dashboard");
      return;
    }
    if (keysRes.ok) {
      const data = await keysRes.json();
      setKeys(data.keys ?? []);
    }
    if (usageRes.ok) {
      setUsage(await usageRes.json());
    }
  }, [router]);

  useEffect(() => {
    loadData();
    const params = new URLSearchParams(window.location.search);
    if (params.get("welcome") === "1") {
      forceWelcome.current = true;
      setIsWelcomeFlow(true);
      params.delete("welcome");
      const qs = params.toString();
      router.replace(`/dashboard${qs ? `?${qs}` : ""}`, { scroll: false });
    }
    fetch("/api/keys/flash")
      .then((r) => r.json())
      .then((data: { key?: string | null }) => {
        if (data.key) {
          setNewKey(data.key);
          setIsWelcomeFlow(true);
        }
      })
      .catch(() => null);
  }, [loadData, router]);

  useEffect(() => {
    if (!usage?.email) return;
    setWelcomeDismissed(
      localStorage.getItem(welcomeDismissKey(usage.email)) === "1",
    );
  }, [usage?.email]);

  useEffect(() => {
    if ((usage?.recentUsage.length ?? 0) > 0 && !welcomeDismissed) {
      if (usage?.email) {
        localStorage.setItem(welcomeDismissKey(usage.email), "1");
      }
      setWelcomeDismissed(true);
    }
  }, [usage?.recentUsage.length, usage?.email, welcomeDismissed]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      toast.success("Credits purchased — balance updating shortly.");
      loadData();
    }
  }, [loadData]);

  async function createKey() {
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: keyName }),
    });
    if (res.ok) {
      const data = await res.json();
      setNewKey(data.key);
      loadData();
    }
  }

  async function openBillingPortal() {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = (await res.json()) as { url?: string; error?: string };

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      toast.error(data.error ?? "Could not open billing portal.");
    } catch {
      toast.error("Could not open billing portal.");
    } finally {
      setPortalLoading(false);
    }
  }

  async function revokeKey(id: string) {
    await fetch(`/api/keys/${id}`, { method: "DELETE" });
    loadData();
  }

  function dismissWelcome() {
    if (usage?.email) {
      localStorage.setItem(welcomeDismissKey(usage.email), "1");
    }
    setWelcomeDismissed(true);
  }

  const showWelcomePanel =
    Boolean(newKey) &&
    isWelcomeFlow &&
    !welcomeDismissed &&
    usage?.trustStatus !== "blocked";

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My account</h1>
        <form action="/auth/signout" method="POST">
          <Button type="submit" variant="ghost" size="sm">
            Sign out
          </Button>
        </form>
      </div>

      {usage?.trustStatus === "blocked" ? (
        <div className="mt-8 border border-yellow-500/40 bg-yellow-500/10 p-6">
          <p className="font-medium text-yellow-200">Account under review</p>
          <p className="mt-2 text-sm text-muted">
            {usage.trustBlockReason ??
              "We could not verify your signup automatically. Free credits are paused until review completes."}
          </p>
        </div>
      ) : null}

      {showWelcomePanel && newKey && usage ? (
        <WelcomePanel
          apiKey={newKey}
          creditsAvailable={usage.creditsAvailable}
          onDismiss={dismissWelcome}
        />
      ) : null}

      {usage && !usage.signupAttribution ? (
        <AttributionSurvey
          onSubmitted={() =>
            setUsage((u) => (u ? { ...u, signupAttribution: "submitted" } : u))
          }
        />
      ) : null}

      {usage ? (
        <div className="mt-8 border border-border bg-card p-6">
          <p className="text-sm text-muted">Account</p>
          <p className="mt-1 text-lg font-medium">{usage.email ?? "Signed in"}</p>
          {usage.createdAt ? (
            <p className="mt-1 text-sm text-muted">
              Joined {formatJoined(usage.createdAt)}
            </p>
          ) : null}
        </div>
      ) : null}

      {usage && (
        <div id="billing" className="mt-8 border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Credit balance</p>
              <p className="text-xl font-semibold tabular-nums">
                {usage.creditsAvailable.toLocaleString()} credits available
              </p>
              <p className="mt-1 text-sm text-muted">
                {usage.accountType === "free"
                  ? `${usage.freeCreditsRemaining.toLocaleString()} free · ${usage.creditBalance.toLocaleString()} prepaid`
                  : `${usage.creditBalance.toLocaleString()} prepaid`}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-border">
              <div
                className={`h-full transition-[width] duration-200 ease-out ${
                  usage.usagePercent >= 90
                    ? "bg-red-500"
                    : usage.usagePercent >= 75
                      ? "bg-yellow-500"
                      : "bg-accent"
                }`}
                style={{ width: `${Math.min(usage.usagePercent, 100)}%` }}
              />
            </div>
            {usage.alert && (
              <p role="alert" className="mt-2 text-sm text-muted">
                {usage.alert === "limit_reached"
                  ? "Out of credits. Buy a pack to continue."
                  : usage.alert === "low_balance"
                    ? "Low balance — consider buying credits or enabling auto-refill."
                    : "Credits running low."}
              </p>
            )}
          </div>

          <div className="mt-6">
            <CreditPackGrid compact />
          </div>

          {usage.hasBillingAccount ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={openBillingPortal}
              disabled={portalLoading}
            >
              {portalLoading ? "Loading…" : "Manage payment methods"}
            </Button>
          ) : null}

          <AutoRefillSettings />
          <PurchaseHistory />

          {usage.recentUsage.length > 0 ? (
            <div className="mt-6">
              <h3 className="text-sm font-medium">Recent usage</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {usage.recentUsage.map((u, i) => (
                  <li key={`${u.created_at}-${i}`}>
                    {u.operation} · {u.credits} credits ·{" "}
                    {new Date(u.created_at).toLocaleString()}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}

      <EvidencePlanPanel />
      <EvidencePacksPanel />

      <div className="mt-8 border border-border bg-card p-6">
        <h2 className="font-semibold">API Keys</h2>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="min-w-0 flex-1">
            <Input
              placeholder="Key name"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              className="w-full"
            />
          </div>
          <Button
            onClick={createKey}
            className="shrink-0"
            disabled={usage?.trustStatus === "blocked"}
          >
            Create key
          </Button>
        </div>
        {newKey && !showWelcomePanel && (
          <div className="mt-4 border border-accent/30 bg-accent-muted/30 p-4">
            <p className="text-sm font-medium text-accent">
              Save this key. It won&apos;t be shown again
            </p>
            <code className="mt-2 block break-all font-mono text-sm">{newKey}</code>
          </div>
        )}
        <ul className="mt-6 space-y-3">
          {keys.length === 0 ? (
            <li className="border border-dashed border-border px-4 py-6 text-sm text-muted">
              No API keys yet.
            </li>
          ) : (
            keys.map((key) => (
              <li
                key={key.id}
                className="flex items-center justify-between border border-border px-4 py-3"
              >
                <div>
                  <p className="font-medium">{key.name}</p>
                  <p className="font-mono text-xs text-muted">{key.key_prefix}…</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => revokeKey(key.id)}>
                  Revoke
                </Button>
              </li>
            ))
          )}
        </ul>
      </div>

      <ReferralWidget />
    </div>
  );
}
