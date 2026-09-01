"use client";

import { useEffect, useState } from "react";

type Purchase = {
  id: string;
  packId: string;
  amountUsdCents: number;
  creditsGranted: number;
  status: string;
  createdAt: string;
};

export function PurchaseHistory() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  useEffect(() => {
    fetch("/api/dashboard/billing/history")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data?.purchases && setPurchases(data.purchases))
      .catch(() => null);
  }, []);

  if (purchases.length === 0) return null;

  return (
    <div className="mt-6 border border-border bg-card p-6">
      <h2 className="font-semibold">Purchase history</h2>
      <ul className="mt-4 space-y-2 text-sm">
        {purchases.map((p) => (
          <li key={p.id} className="flex justify-between border-b border-border/50 py-2">
            <span>
              {Number(p.creditsGranted).toLocaleString()} credits ({p.packId})
            </span>
            <span className="text-muted">
              ${(p.amountUsdCents / 100).toFixed(2)} ·{" "}
              {new Date(p.createdAt).toLocaleDateString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
