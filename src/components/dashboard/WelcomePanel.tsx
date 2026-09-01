"use client";

import { useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { buildWelcomeQrCurlWithOutput } from "@/lib/api/build-curl";
import { trackGrowthEvent } from "@/lib/analytics/events";
import { Button } from "@/components/ui/button";

type WelcomePanelProps = {
  apiKey: string;
  creditsAvailable: number;
  onDismiss: () => void;
};

export function WelcomePanel({
  apiKey,
  creditsAvailable,
  onDismiss,
}: WelcomePanelProps) {
  const curl = buildWelcomeQrCurlWithOutput(apiKey);

  useEffect(() => {
    trackGrowthEvent("dashboard_welcome_impression");
    trackGrowthEvent("signup_completed", { source: "dashboard_welcome" });
  }, []);

  async function copyCurl() {
    await navigator.clipboard.writeText(curl);
    toast.success("cURL copied");
    trackGrowthEvent("dashboard_welcome_copy_curl", { endpoint: "/api/v1/qr" });
  }

  async function copyKey() {
    await navigator.clipboard.writeText(apiKey);
    toast.success("API key copied");
    trackGrowthEvent("dashboard_welcome_copy_key");
  }

  function handleDismiss() {
    trackGrowthEvent("dashboard_welcome_dismiss");
    onDismiss();
  }

  return (
    <div className="mt-8 border border-accent/30 bg-accent-muted/20 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-accent">Your API key is ready</p>
          <p className="mt-1 text-sm text-muted">
            Run this command to make your first API call (
            {creditsAvailable.toLocaleString()} credits available).
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="self-end sm:self-start shrink-0"
          onClick={handleDismiss}
        >
          Dismiss
        </Button>
      </div>

      <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-background p-3 sm:p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all">
        {curl}
      </pre>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button className="w-full sm:w-auto" onClick={() => void copyCurl()}>
          Copy cURL
        </Button>
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => void copyKey()}
        >
          Copy API key
        </Button>
        <Link
          href="/docs#qr"
          className="inline-flex h-10 w-full items-center justify-center rounded-md px-4 text-sm font-medium hover:bg-card hover:text-foreground sm:w-auto"
        >
          Open docs
        </Link>
      </div>

      <p className="mt-3 text-xs text-muted">
        Save your key — it won&apos;t be shown again after you leave this page.
      </p>
    </div>
  );
}
