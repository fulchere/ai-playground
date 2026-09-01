"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ReferralWidget } from "@/components/dashboard/ReferralWidget";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TierId } from "@/lib/pricing";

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
  tier: TierId;
  tierName: string;
  creditsUsed: number;
  includedCredits: number;
  usagePercent: number;
  alert: string | null;
  trustStatus: string;
  trustBlockReason: string | null;
  hasBillingAccount: boolean;
  stripeConfigured: boolean;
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
    fetch("/api/keys/flash")
      .then((r) => r.json())
      .then((data: { key?: string | null }) => {
        if (data.key) setNewKey(data.key);
      })
      .catch(() => null);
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

  async function revokeKey(id: string) {
    await fetch(`/api/keys/${id}`, { method: "DELETE" });
    loadData();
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

      if (res.status === 503) {
        toast.error("Billing is not configured. Contact support.");
      } else if (res.status === 404) {
        toast.error("No billing account - subscribe from Pricing first.");
      } else {
        toast.error(data.error ?? "Could not open billing portal. Try again.");
      }
    } catch {
      toast.error("Could not open billing portal. Try again.");
    } finally {
      setPortalLoading(false);
    }
  }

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
          <p className="mt-2 text-sm text-muted">
            Agents can still pay per call via x402 USDC. See{" "}
            <Link href="/docs" className="text-foreground underline-offset-4 hover:underline">
              docs
            </Link>{" "}
            for MCP install.
          </p>
        </div>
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
        <div className="mt-8 border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Current plan</p>
              <p className="text-xl font-semibold">{usage.tierName}</p>
            </div>
            <Link href="/#pricing">
              <Button variant="outline" size="sm">Upgrade</Button>
            </Link>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm">
              <span>Credits used</span>
              <span className="font-mono">
                {usage.creditsUsed.toFixed(1)} / {usage.includedCredits}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
              <div
                className={`h-full transition-[width] duration-200 ease-out ${
                  usage.usagePercent >= 90 ? "bg-red-500" : usage.usagePercent >= 75 ? "bg-yellow-500" : "bg-accent"
                }`}
                style={{ width: `${Math.min(usage.usagePercent, 100)}%` }}
              />
            </div>
            {usage.alert && (
              <p
                role="alert"
                className={`mt-2 text-sm ${
                usage.alert === "limit_reached" || usage.alert === "90_percent"
                  ? "text-red-400"
                  : usage.alert === "75_percent"
                    ? "text-yellow-400"
                    : "text-muted"
              }`}>
                {usage.alert === "limit_reached"
                  ? "Credit limit reached. Upgrade to continue."
                  : usage.alert === "90_percent"
                    ? "90% of credits used. Consider upgrading."
                    : usage.alert === "75_percent"
                      ? "75% of credits used."
                      : "50% of credits used."}
              </p>
            )}
          </div>
          {usage.hasBillingAccount ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={openBillingPortal}
              disabled={portalLoading}
            >
              {portalLoading ? "Loading…" : "Manage billing"}
            </Button>
          ) : usage.tier !== "developer" ? (
            <p className="mt-4 text-sm text-muted">
              Billing is managed through Stripe after you subscribe.{" "}
              <Link href="/#pricing" className="text-accent underline-offset-4 hover:underline">
                View pricing
              </Link>
            </p>
          ) : null}
        </div>
      )}

      <div className="mt-8 border border-border bg-card p-6">
        <h2 className="font-semibold">API Keys</h2>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="min-w-0 flex-1">
            <label htmlFor="api-key-name" className="sr-only">
              Key name
            </label>
            <Input
              id="api-key-name"
              placeholder="Key name"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              className="w-full"
            />
          </div>
          <Button onClick={createKey} className="shrink-0 whitespace-nowrap px-5" disabled={usage?.trustStatus === "blocked"}>
            Create key
          </Button>
        </div>
        {newKey && (
          <div className="mt-4 border border-accent/30 bg-accent-muted/30 p-4">
            <p className="text-sm font-medium text-accent">Save this key. It won&apos;t be shown again</p>
            <code className="mt-2 block break-all font-mono text-sm">{newKey}</code>
          </div>
        )}
        <ul className="mt-6 space-y-3">
          {keys.length === 0 ? (
            <li className="border border-dashed border-border px-4 py-6 text-sm text-muted">
              No API keys yet. Create one to call ForgeKit from your app or agent.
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
