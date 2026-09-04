import {
  buildBrowserlessBody,
  buildBrowserlessUrl,
  type CaptureJobPayload,
} from "@/lib/capture/browserless";
import { CaptureTooLargeError, readBodyCapped } from "@/lib/capture/read-capped";
import { SHOT_SEED_CONFIG } from "@/lib/pseo/shot-seed-config";

export type BrowserlessFetchResult = {
  raw: Buffer;
  status: number;
};

export async function fetchBrowserlessCapture(
  kind: "screenshot" | "pdf",
  payload: CaptureJobPayload,
  options?: {
    blockCookieBanners?: boolean;
    blockAds?: boolean;
    watermark?: boolean;
    timeoutMs?: number;
  },
): Promise<BrowserlessFetchResult> {
  const browserlessUrl = process.env.BROWSERLESS_URL?.trim();
  if (!browserlessUrl) {
    throw new Error("BROWSERLESS_URL not configured");
  }

  const token = process.env.BROWSERLESS_TOKEN ?? "";
  const endpoint = buildBrowserlessUrl(browserlessUrl, kind, token, {
    blockCookieBanners: options?.blockCookieBanners ?? true,
    blockAds: options?.blockAds ?? true,
  });

  const bodyPayload: CaptureJobPayload = {
    ...payload,
    ...(kind === "screenshot"
      ? {
          width: payload.width ?? 1280,
          height: payload.height ?? 720,
        }
      : {}),
  };

  if (options?.watermark && bodyPayload.html) {
    const { injectHtmlFooter } = await import("@/lib/badge");
    bodyPayload.html = injectHtmlFooter(bodyPayload.html);
  }

  if (kind === "pdf" && options?.watermark) {
    bodyPayload.watermark = true;
  }

  const timeoutMs = options?.timeoutMs ?? SHOT_SEED_CONFIG.browserlessTimeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildBrowserlessBody(kind, bodyPayload)),
      signal: controller.signal,
    });

    if (res.status === 429) {
      throw new BrowserlessRateLimitError("Browserless rate limited (429)");
    }

    if (!res.ok || !res.body) {
      throw new Error(`Browserless error: ${res.status}`);
    }

    const raw = await readBodyCapped(res.body);
    return { raw, status: res.status };
  } catch (err) {
    if (err instanceof CaptureTooLargeError) {
      throw err;
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Browserless timeout");
    }
    if (err instanceof Error && err.message === "fetch failed") {
      const cause =
        err.cause instanceof Error
          ? err.cause.message
          : err.cause
            ? String(err.cause)
            : "unknown network error";
      throw new Error(`Browserless fetch failed (${kind}): ${cause}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export class BrowserlessRateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BrowserlessRateLimitError";
  }
}
