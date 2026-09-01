"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { GrowthEvent } from "@/lib/analytics/events";
import { trackGrowthEvent } from "@/lib/analytics/events";

type UtilityKind = "screenshot" | "pdf" | "qr" | "og" | "link-preview" | "json-validator";

const TOOL_PATHS: Record<UtilityKind, string> = {
  screenshot: "/tools/screenshot",
  pdf: "/tools/pdf",
  qr: "/tools/qr",
  og: "/tools/og",
  "link-preview": "/tools/link-preview",
  "json-validator": "/tools/json-validator",
};

const TOOL_LABELS: Record<UtilityKind, string> = {
  screenshot: "Try the screenshot tool",
  pdf: "Try the PDF tool",
  qr: "Try the QR generator",
  og: "Try the OG image tool",
  "link-preview": "Try link preview",
  "json-validator": "Try JSON validator",
};

type UtilityCtaProps = {
  utility: UtilityKind;
  refTag?: string;
  className?: string;
  viewEvent?: GrowthEvent;
  clickEvent?: GrowthEvent;
  eventProps?: Record<string, string>;
};

export function UtilityCta({
  utility,
  refTag = "utility",
  className = "mt-8",
  viewEvent,
  clickEvent,
  eventProps,
}: UtilityCtaProps) {
  const signupHref = `/signup?ref=${refTag}`;

  useEffect(() => {
    if (viewEvent) trackGrowthEvent(viewEvent, eventProps);
  }, [viewEvent, eventProps]);

  return (
    <p className={`text-sm ${className}`}>
      <Link href={TOOL_PATHS[utility]} className="text-accent hover:underline">
        {TOOL_LABELS[utility]}
      </Link>
      {" · "}
      <Link href="/docs" className="text-accent hover:underline">
        API docs
      </Link>
      {" · "}
      <Link
        href={signupHref}
        className="text-accent hover:underline"
        onClick={() => {
          if (clickEvent) trackGrowthEvent(clickEvent, eventProps);
        }}
      >
        Get API key
      </Link>
    </p>
  );
}

export function PseoHubFooter({
  primaryHref,
  primaryLabel,
  secondaryLinks,
  className = "mt-8",
}: {
  primaryHref: string;
  primaryLabel: string;
  secondaryLinks: Array<{ href: string; label: string }>;
  className?: string;
}) {
  return (
    <section className={className}>
      <p className="text-sm">
        <Link href={primaryHref} className="text-accent hover:underline">
          {primaryLabel}
        </Link>
        {secondaryLinks.map((link) => (
          <span key={link.href}>
            {" · "}
            <Link href={link.href} className="text-accent hover:underline">
              {link.label}
            </Link>
          </span>
        ))}
      </p>
    </section>
  );
}
