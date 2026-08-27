"use client";

import dynamic from "next/dynamic";

export const ScreenshotPreviewLazy = dynamic(
  () =>
    import("./ScreenshotPreview").then((m) => m.ScreenshotPreview),
  { ssr: false, loading: () => null },
);
