"use client";

import { useState } from "react";
import type { CreditPackId } from "@/lib/pricing";
import { CREDIT_PACKS } from "@/lib/pricing";

export function CreditPackGrid({ compact = false }: { compact?: boolean }) {
  const [loadingPack, setLoadingPack] = useState<CreditPackId | null>(null);

  async function handleBuy(packId: CreditPackId) {
    setLoadingPack(packId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "Checkout unavailable.");
      }
    } catch {
      alert("Checkout failed.");
    } finally {
      setLoadingPack(null);
    }
  }

  return (
    <div
      className={
        compact
          ? "grid gap-3 sm:grid-cols-3"
          : "mt-8 grid gap-px border border-border bg-border sm:grid-cols-3"
      }
    >
      {CREDIT_PACKS.map((pack) => (
        <div
          key={pack.id}
          className={`flex flex-col bg-background p-5 ${pack.badge ? "shadow-[inset_1px_0_0_0_var(--color-accent)]" : ""}`}
        >
          {pack.badge && (
            <span className="ui-label mb-2">Best value</span>
          )}
          <h3 className="font-semibold">{pack.name}</h3>
          <p className="mt-2 text-3xl font-bold tabular-nums">${pack.priceUsd}</p>
          <p className="mt-1 text-sm text-muted">
            ${(pack.priceUsd / pack.credits).toFixed(4)}/credit
          </p>
          <button
            type="button"
            onClick={() => handleBuy(pack.id)}
            disabled={loadingPack === pack.id}
            className="pressable btn-primary mt-auto w-full rounded-md py-2.5 text-sm font-medium disabled:opacity-50"
          >
            {loadingPack === pack.id ? "Loading…" : "Buy credits"}
          </button>
        </div>
      ))}
    </div>
  );
}
