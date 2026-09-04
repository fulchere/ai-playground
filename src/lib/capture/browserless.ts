/**
 * Browserless request builder for screenshot/PDF jobs.
 * Supports URL or raw HTML, plus agent-clean capture flags.
 */

export type CaptureJobPayload = {
  url?: string;
  html?: string;
  fullPage?: boolean;
  width?: number;
  height?: number;
  format?: "png" | "jpeg" | "webp";
  blockCookieBanners?: boolean;
  blockAds?: boolean;
  maxHeight?: number;
  selector?: string;
  paperFormat?: "A4" | "Letter";
  watermark?: boolean;
};

export function buildBrowserlessUrl(
  base: string,
  kind: "screenshot" | "pdf",
  token: string,
  _opts?: { blockCookieBanners?: boolean; blockAds?: boolean },
): string {
  const path = kind === "screenshot" ? "/screenshot" : "/pdf";
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  // Hosted Browserless v2 rejects unknown query params (blockAds / blockConsentModals).
  // Stealth/consent options belong in launch/body when supported — token-only URL for REST.
  const qs = params.toString();
  return `${base.replace(/\/$/, "")}${path}${qs ? `?${qs}` : ""}`;
}

export function buildBrowserlessBody(
  kind: "screenshot" | "pdf",
  payload: CaptureJobPayload,
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (payload.url) body.url = payload.url;
  if (payload.html) body.html = payload.html;

  if (kind === "screenshot") {
    const options: Record<string, unknown> = {
      type: payload.format === "jpeg" ? "jpeg" : payload.format === "webp" ? "webp" : "png",
      fullPage: Boolean(payload.fullPage),
    };
    if (payload.maxHeight && payload.fullPage) {
      // Soft cap: Browserless/Playwright can crash on extremely tall pages.
      options.clip = undefined;
      body.scrollPage = true;
      body.maxHeight = payload.maxHeight;
    }
    body.options = options;
    if (payload.width || payload.height) {
      body.viewport = {
        width: payload.width ?? 1280,
        height: payload.height ?? 720,
      };
    }
    if (payload.selector) body.selector = payload.selector;
  } else {
    body.options = {
      format: payload.paperFormat ?? "A4",
      printBackground: true,
    };
    if (payload.watermark) {
      body.displayHeaderFooter = true;
      body.footerTemplate = `<div style="width:100%;font-size:9px;text-align:center;color:#888;padding:0 24px;">
        Generated with ForgeKit · useforgekit.dev/pdf
      </div>`;
      body.margin = { bottom: "48px" };
    }
  }

  return body;
}
