import { fetchBrowserlessCapture } from "@/lib/capture/fetch-browserless";
import type { CaptureJobPayload } from "@/lib/capture/browserless";
import { assertSafeUrl, resolveSafeUrl, safeFetch } from "@/lib/ssrf";
import * as tls from "node:tls";

export type EvidenceCaptureResult = {
  screenshot: Buffer;
  pdf: Buffer;
  html: string;
  headersJson: string;
  tlsJson: string;
  finalUrl: string;
  redirectChain: string[];
  httpStatus: number | null;
  userAgent: string;
  chromiumVersion: string | null;
  egressIp: string | null;
  captureStartedAt: string;
  captureCompletedAt: string;
};

const DEFAULT_UA =
  "ForgeKit-Evidence/1.0 (+https://useforgekit.dev; tamper-evident capture)";

async function fetchBrowserlessHtml(
  payload: CaptureJobPayload,
  timeoutMs = 60_000,
): Promise<Buffer> {
  const browserlessUrl = process.env.BROWSERLESS_URL?.trim();
  if (!browserlessUrl) {
    throw new Error("BROWSERLESS_URL not configured");
  }
  const token = process.env.BROWSERLESS_TOKEN ?? "";
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  const qs = params.toString();
  const endpoint = `${browserlessUrl.replace(/\/$/, "")}/content${qs ? `?${qs}` : ""}`;

  const body: Record<string, unknown> = {};
  if (payload.url) body.url = payload.url;
  if (payload.html) body.html = payload.html;
  if (payload.width || payload.height) {
    body.viewport = {
      width: payload.width ?? 1440,
      height: payload.height ?? 900,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) {
      throw new Error(`Browserless /content error: ${res.status}`);
    }
    return Buffer.from(await res.arrayBuffer());
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Browserless /content timeout");
    }
    if (err instanceof Error && err.message === "fetch failed") {
      const cause =
        err.cause instanceof Error
          ? err.cause.message
          : err.cause
            ? String(err.cause)
            : "unknown network error";
      throw new Error(`Browserless /content fetch failed: ${cause}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function collectHttpMeta(url: string): Promise<{
  finalUrl: string;
  redirectChain: string[];
  status: number | null;
  headers: Record<string, string>;
}> {
  assertSafeUrl(url);
  const redirectChain: string[] = [];
  let current = url;
  let status: number | null = null;
  const headers: Record<string, string> = {};

  for (let hop = 0; hop < 5; hop++) {
    redirectChain.push(current);
    const res = await safeFetch(current, {
      method: "GET",
      headers: { "User-Agent": DEFAULT_UA, Accept: "text/html,application/xhtml+xml" },
      timeoutMs: 15_000,
      maxRedirects: 0,
    });
    status = res.status;
    res.headers.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) break;
      current = new URL(loc, current).href;
      assertSafeUrl(current);
      continue;
    }
    // Drain body lightly (don't store full GET here — Browserless owns DOM)
    try {
      await res.arrayBuffer();
    } catch {
      /* ignore */
    }
    break;
  }

  return { finalUrl: current, redirectChain, status, headers };
}

async function collectTlsSummary(url: string): Promise<Record<string, unknown>> {
  try {
    const parsed = await resolveSafeUrl(url);
    if (parsed.protocol !== "https:") {
      return { ok: false, reason: "not_https" };
    }
    const host = parsed.hostname;
    const port = parsed.port ? Number(parsed.port) : 443;

    return await new Promise((resolve) => {
      const socket = tls.connect(
        { host, port, servername: host, rejectUnauthorized: false, timeout: 8_000 },
        () => {
          const cert = socket.getPeerCertificate();
          socket.end();
          if (!cert || Object.keys(cert).length === 0) {
            resolve({ ok: false, reason: "no_cert" });
            return;
          }
          resolve({
            ok: true,
            subject: cert.subject,
            issuer: cert.issuer,
            valid_from: cert.valid_from,
            valid_to: cert.valid_to,
            fingerprint256: cert.fingerprint256 ?? cert.fingerprint,
            serialNumber: cert.serialNumber,
          });
        },
      );
      socket.on("error", (err) => {
        resolve({ ok: false, reason: err.message });
      });
      socket.on("timeout", () => {
        socket.destroy();
        resolve({ ok: false, reason: "timeout" });
      });
    });
  } catch (e) {
    return {
      ok: false,
      reason: e instanceof Error ? e.message : "tls_error",
    };
  }
}

/**
 * Capture screenshot + PDF + DOM HTML + HTTP headers + TLS summary for a public URL.
 */
export async function captureEvidenceUrl(opts: {
  url: string;
  viewport?: { width: number; height: number };
  fullPage?: boolean;
}): Promise<EvidenceCaptureResult> {
  assertSafeUrl(opts.url);
  const captureStartedAt = new Date().toISOString();
  const width = opts.viewport?.width ?? 1440;
  const height = opts.viewport?.height ?? 900;
  const payload: CaptureJobPayload = {
    url: opts.url,
    fullPage: opts.fullPage !== false,
    width,
    height,
    format: "png",
    paperFormat: "Letter",
  };

  // Free Browserless plans allow ~2 concurrent browsers — avoid parallel open.
  const shot = await fetchBrowserlessCapture("screenshot", payload, {
    blockCookieBanners: true,
    blockAds: true,
    watermark: false,
    timeoutMs: 90_000,
  });
  const pdf = await fetchBrowserlessCapture("pdf", payload, {
    blockCookieBanners: true,
    blockAds: true,
    watermark: false,
    timeoutMs: 90_000,
  });
  const htmlBuf = await fetchBrowserlessHtml(payload, 90_000);
  const [httpMeta, tlsSummary] = await Promise.all([
    collectHttpMeta(opts.url),
    collectTlsSummary(opts.url),
  ]);

  const captureCompletedAt = new Date().toISOString();
  const headersPayload = {
    captured_at: captureCompletedAt,
    request_url: opts.url,
    final_url: httpMeta.finalUrl,
    redirect_chain: httpMeta.redirectChain,
    http_status: httpMeta.status,
    response_headers: httpMeta.headers,
  };

  return {
    screenshot: shot.raw,
    pdf: pdf.raw,
    html: htmlBuf.toString("utf8"),
    headersJson: `${JSON.stringify(headersPayload, null, 2)}\n`,
    tlsJson: `${JSON.stringify(tlsSummary, null, 2)}\n`,
    finalUrl: httpMeta.finalUrl,
    redirectChain: httpMeta.redirectChain,
    httpStatus: httpMeta.status,
    userAgent: DEFAULT_UA,
    chromiumVersion: process.env.BROWSERLESS_CHROMIUM_VERSION?.trim() || null,
    egressIp: null,
    captureStartedAt,
    captureCompletedAt,
  };
}
