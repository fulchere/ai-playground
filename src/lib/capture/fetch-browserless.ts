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

const ERROR_BODY_MAX = 200;

async function summarizeBrowserlessErrorBody(res: Response): Promise<string> {
  try {
    const text = (await res.text()).replace(/\s+/g, " ").trim();
    if (!text) return "";
    return text.length > ERROR_BODY_MAX
      ? `${text.slice(0, ERROR_BODY_MAX)}…`
      : text;
  } catch {
    return "";
  }
}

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

    if (!res.ok) {
      const detail = await summarizeBrowserlessErrorBody(res);
      throw new Error(
        detail
          ? `Browserless error: ${res.status} — ${detail}`
          : `Browserless error: ${res.status}`,
      );
    }

    if (!res.body) {
      throw new Error(`Browserless error: ${res.status} — empty body`);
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

/** Transient Browserless failures worth a short retry in render_jobs. */
export function isTransientBrowserlessError(err: unknown): boolean {
  if (err instanceof BrowserlessRateLimitError) return true;
  if (!(err instanceof Error)) return false;
  const msg = err.message;
  if (msg === "Browserless timeout") return true;
  if (msg.startsWith("Browserless fetch failed")) return true;
  const statusMatch = /^Browserless error: (\d+)/.exec(msg);
  if (!statusMatch) return false;
  const status = Number(statusMatch[1]);
  return status >= 500 || status === 429;
}

export class BrowserlessRateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BrowserlessRateLimitError";
  }
}
