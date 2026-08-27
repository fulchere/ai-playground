"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { LiveApiDemo } from "./LiveApiDemo";

export const LiveApiDemoLazy = dynamic(
  () => import("./LiveApiDemo").then((m) => m.LiveApiDemo),
  {
    ssr: false,
    loading: () => (
      <div
        className="tool-workspace min-h-48 animate-pulse border border-border bg-card p-6"
        aria-hidden
      />
    ),
  },
) as typeof LiveApiDemo;

export type LiveApiDemoLazyProps = ComponentProps<typeof LiveApiDemoLazy>;
