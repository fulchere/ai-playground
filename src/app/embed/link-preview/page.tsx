"use client";

import { Suspense } from "react";
import EmbedLinkPreviewPage from "./EmbedClient";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4 text-sm text-muted">Loading…</p>}>
      <EmbedLinkPreviewPage />
    </Suspense>
  );
}
