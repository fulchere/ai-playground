/** Publish and sitemap priority for indexation ramp. */

export const COMMERCIAL_TEMPLATES = [
  "comparison",
  "best_api",
  "pdf",
] as const;

export const MID_INTENT_TEMPLATES = ["alternative", "integration"] as const;

/** Frozen until impression index rate ≥50% and T0 templates ≥60%. */
export const FROZEN_PUBLISH_TEMPLATES = new Set(["screenshot", "qr"]);

export const TEMPLATE_PUBLISH_ORDER = [
  ...COMMERCIAL_TEMPLATES,
  ...MID_INTENT_TEMPLATES,
  "screenshot",
  "qr",
] as const;

/** Top screenshot URLs in sitemap (tail deferred until head ≥60% indexed). */
export const SCREENSHOT_HEAD_LIMIT = 150;

export const SCREENSHOT_CATEGORY_HUBS = [
  "/screenshots/saas",
  "/screenshots/news",
  "/screenshots/ecommerce",
] as const;
