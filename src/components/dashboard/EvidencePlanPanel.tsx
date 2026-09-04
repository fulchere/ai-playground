"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { EVIDENCE_PLANS, type EvidencePlanId } from "@/lib/evidence/plans";
import { Button } from "@/components/ui/button";

type EntitlementPayload = {
  plan: EvidencePlanId | null;
  status: string | null;
  packsPerMonth: number;
  packsUsedPeriod: number;
  packsRemaining: number;
  periodEnd: string | null;
  defaultRetentionDays: number | null;
  paygCreditsPerPack: number;
};

export function EvidencePlanPanel() {
  const [data, setData] = useState<EntitlementPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<EvidencePlanId | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/evidence-plan");
      if (res.status === 401) {
        setData(null);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as EntitlementPayload;
      setData(json);
      setError(null);
    } catch {
      setError("Could not load Evidence plan");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function subscribe(planId: EvidencePlanId) {
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/stripe/checkout-evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (body.url) {
        window.location.href = body.url;
        return;
      }
      alert(body.error ?? "Checkout unavailable.");
    } catch {
      alert("Checkout failed.");
    } finally {
      setLoadingPlan(null);
    }
  }

  async function openPortal() {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const body = (await res.json()) as { url?: string; error?: string };
      if (body.url) {
        window.location.href = body.url;
        return;
      }
      alert(body.error ?? "Billing portal unavailable.");
    } catch {
      alert("Billing portal failed.");
    } finally {
      setPortalLoading(false);
    }
  }

  if (error) {
    return (
      <div id="evidence-plan" className="mt-8 border border-border bg-card p-6">
        <h2 className="font-semibold">Evidence plan</h2>
        <p className="mt-2 text-sm text-muted">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div id="evidence-plan" className="mt-8 border border-border bg-card p-6">
        <h2 className="font-semibold">Evidence plan</h2>
        <p className="mt-2 text-sm text-muted">Loading…</p>
      </div>
    );
  }

  const active =
    data.plan &&
    (data.status === "active" || data.status === "trialing");

  return (
    <div id="evidence-plan" className="mt-8 border border-border bg-card p-6">
      <h2 className="font-semibold">Evidence plan</h2>
      {active ? (
        <div className="mt-3 space-y-2 text-sm">
          <p>
            <span className="font-medium capitalize">{data.plan}</span>
            {" · "}
            {data.packsUsedPeriod}/{data.packsPerMonth} packs this period
            {" · "}
            {data.packsRemaining} remaining
          </p>
          {data.periodEnd ? (
            <p className="text-muted">
              Period ends {new Date(data.periodEnd).toLocaleDateString()}
              {data.defaultRetentionDays
                ? ` · default retention ${data.defaultRetentionDays}d`
                : null}
            </p>
          ) : null}
          <p className="text-muted">
            After allowance, packs cost {data.paygCreditsPerPack} credits each.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void openPortal()}
            disabled={portalLoading}
          >
            {portalLoading ? "Loading…" : "Manage subscription"}
          </Button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          PAYG: {data.paygCreditsPerPack} credits per pack. Or subscribe for a
          monthly allowance. See{" "}
          <Link href="/evidence" className="text-accent hover:underline">
            /evidence
          </Link>{" "}
          and{" "}
          <Link
            href="/docs?playground=evidence"
            className="text-accent hover:underline"
          >
            docs playground
          </Link>
          .
        </p>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {EVIDENCE_PLANS.map((plan) => {
          const isCurrent = active && data.plan === plan.id;
          return (
            <div
              key={plan.id}
              className="flex flex-col border border-border bg-background p-4"
            >
              <h3 className="font-medium">{plan.name}</h3>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                ${plan.priceUsd}
                <span className="text-sm font-normal text-muted">/mo</span>
              </p>
              <p className="mt-1 text-xs text-muted">
                {plan.packsPerMonth} packs · {plan.defaultRetentionDays}d
                retention
              </p>
              <button
                type="button"
                disabled={isCurrent || loadingPlan === plan.id}
                onClick={() => void subscribe(plan.id)}
                className="pressable btn-primary mt-4 w-full rounded-md py-2 text-sm font-medium disabled:opacity-50"
              >
                {isCurrent
                  ? "Current plan"
                  : loadingPlan === plan.id
                    ? "Loading…"
                    : active
                      ? `Switch to ${plan.id}`
                      : "Subscribe"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
