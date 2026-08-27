"use client";

import { useEffect } from "react";
import Link from "next/link";
import { trackGrowthEvent } from "@/lib/analytics/events";
import { ApiPlayground } from "@/components/docs/ApiPlayground";

const BADGE_DEMOS: Record<
  string,
  { title: string; description: string; toolHref: string }
> = {
  og: {
    title: "OG Image API",
    description: "Dynamic social cards with a subtle ForgeKit badge on free tiers.",
    toolHref: "/tools/og",
  },
  qr: {
    title: "QR Code API",
    description: "Scannable codes with optional watermark for attribution.",
    toolHref: "/tools/qr",
  },
  screenshot: {
    title: "Screenshot API",
    description: "Full-page captures with badge overlay on Developer and Starter plans.",
    toolHref: "/tools/screenshot",
  },
  pdf: {
    title: "PDF API",
    description: "HTML-to-PDF with footer attribution on watermarked tiers.",
    toolHref: "/tools/pdf",
  },
};

export function BadgeLandingClient({ outputType }: { outputType: string }) {
  const demo = BADGE_DEMOS[outputType] ?? BADGE_DEMOS.screenshot;

  useEffect(() => {
    trackGrowthEvent("badge_landing_view", { type: outputType });
  }, [outputType]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="font-mono text-xs text-muted">Made with ForgeKit</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em]">{demo.title}</h1>
      <p className="mt-3 text-muted">{demo.description}</p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link
          href="/signup?utm_source=badge&utm_medium=landing"
          className="btn-primary pressable inline-flex rounded-md px-5 py-2.5 text-sm font-medium"
          onClick={() => trackGrowthEvent("badge_click", { type: outputType })}
        >
          Get API key (free)
        </Link>
        <Link
          href={demo.toolHref}
          className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
        >
          Try live demo
        </Link>
      </div>
      {outputType === "qr" && (
        <div className="mt-12">
          <ApiPlayground
            title="Generate a QR code"
            endpoint="/api/v1/qr"
            method="POST"
            responseType="image"
            allowAnonymous
            fields={[
              { name: "data", label: "Data", defaultValue: "https://useforgekit.dev" },
              { name: "size", label: "Size", type: "number", defaultValue: "256" },
              { name: "format", label: "Format", defaultValue: "png" },
            ]}
          />
        </div>
      )}
    </div>
  );
}
