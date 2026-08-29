export type ToolSlug =
  | "screenshot"
  | "pdf"
  | "qr"
  | "og"
  | "link-preview"
  | "json-validator";

export type ToolHeroAsset = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

/** Public static paths - avoids _next/image pipeline for faster LCP paint. */
export const TOOL_HERO_ASSETS: Record<ToolSlug, ToolHeroAsset> = {
  screenshot: {
    src: "/marketing/home/hero-poster.webp",
    width: 1280,
    height: 720,
    alt: "Screenshot API capture preview of example.com",
  },
  pdf: {
    src: "/marketing/screenshots/placeholder.webp",
    width: 1280,
    height: 720,
    alt: "HTML to PDF API document conversion preview",
  },
  qr: {
    src: "/marketing/screenshots/placeholder.webp",
    width: 1280,
    height: 720,
    alt: "QR code generator API output preview",
  },
  og: {
    src: "/marketing/screenshots/placeholder.webp",
    width: 1280,
    height: 720,
    alt: "Open Graph image generator API preview",
  },
  "link-preview": {
    src: "/marketing/screenshots/placeholder.webp",
    width: 1280,
    height: 720,
    alt: "Link preview API metadata card preview",
  },
  "json-validator": {
    src: "/marketing/screenshots/placeholder.webp",
    width: 1280,
    height: 720,
    alt: "JSON validate API schema check preview",
  },
};
