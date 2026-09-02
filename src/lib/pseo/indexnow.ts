import { APP_URL } from "@/lib/seo/constants";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_BATCH = 500;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_ATTEMPTS = 4;

export type IndexNowResult = {
  ok: boolean;
  status: number;
  urlCount: number;
  skipped?: string;
  attempts?: number;
  error?: string;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(header: string | null): number | null {
  if (!header?.trim()) return null;
  const seconds = Number(header);
  if (!Number.isNaN(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(header);
  if (!Number.isNaN(date)) return Math.max(0, date - Date.now());
  return null;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function isConfigError(status: number): boolean {
  return status === 403 || status === 422;
}

export async function pingIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) {
    return { ok: true, status: 0, urlCount: 0, skipped: "INDEXNOW_KEY not set" };
  }

  const unique = [...new Set(urls.filter(Boolean))].slice(0, MAX_URLS_PER_BATCH);
  if (unique.length === 0) {
    return { ok: true, status: 0, urlCount: 0, skipped: "no_urls" };
  }

  const body = {
    host: new URL(APP_URL).host,
    key,
    keyLocation: `${APP_URL}/${key}.txt`,
    urlList: unique,
  };

  let lastStatus = 0;
  let lastError: string | undefined;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(INDEXNOW_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      lastStatus = res.status;

      if (res.ok) {
        console.info("[indexnow] ping", {
          status: res.status,
          urlCount: unique.length,
          attempt,
        });
        return { ok: true, status: res.status, urlCount: unique.length, attempts: attempt };
      }

      const responseText = (await res.text()).slice(0, 200);
      lastError = responseText || res.statusText;

      if (isConfigError(res.status)) {
        console.error("[indexnow] config_error", {
          status: res.status,
          urlCount: unique.length,
          body: lastError,
        });
        return {
          ok: false,
          status: res.status,
          urlCount: unique.length,
          attempts: attempt,
          error: lastError,
        };
      }

      if (!isRetryableStatus(res.status) || attempt === MAX_ATTEMPTS) {
        console.warn("[indexnow] failed", {
          status: res.status,
          urlCount: unique.length,
          attempt,
          body: lastError,
        });
        return {
          ok: false,
          status: res.status,
          urlCount: unique.length,
          attempts: attempt,
          error: lastError,
        };
      }

      const retryAfter =
        parseRetryAfterMs(res.headers.get("retry-after")) ??
        Math.min(60_000, 500 * 2 ** (attempt - 1));
      console.warn("[indexnow] retry", { status: res.status, attempt, delayMs: retryAfter });
      await sleep(retryAfter);
    } catch (err) {
      lastError = err instanceof Error ? err.message : "IndexNow request failed";
      if (attempt === MAX_ATTEMPTS) {
        console.error("[indexnow] error", { attempt, message: lastError });
        return {
          ok: false,
          status: lastStatus,
          urlCount: unique.length,
          attempts: attempt,
          error: lastError,
        };
      }
      await sleep(500 * 2 ** (attempt - 1));
    }
  }

  return {
    ok: false,
    status: lastStatus,
    urlCount: unique.length,
    attempts: MAX_ATTEMPTS,
    error: lastError ?? "IndexNow failed",
  };
}

export function pathsToIndexNowUrls(paths: string[]): string[] {
  return paths.map((path) => `${APP_URL}${path.startsWith("/") ? path : `/${path}`}`);
}
