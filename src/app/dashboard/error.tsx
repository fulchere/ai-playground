"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="text-xl font-semibold tracking-tight">Dashboard error</h1>
      <p className="mt-3 text-sm text-muted">
        We could not load this dashboard view. Try refreshing or return to your account.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="btn-primary pressable rounded-md px-4 py-2 text-sm font-medium"
        >
          Retry
        </button>
        <Link
          href="/dashboard"
          className="rounded-md border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-card"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
