import { APP_URL } from "@/lib/seo/constants";

export function buildCurl(
  method: "GET" | "POST",
  url: string,
  body: Record<string, unknown> = {},
  apiKey?: string,
): string {
  const lines = [`curl -X ${method} '${url}'`];
  if (apiKey) lines.push(`  -H 'Authorization: Bearer ${apiKey}'`);
  if (method === "POST") {
    lines.push(`  -H 'Content-Type: application/json'`);
    lines.push(`  -d '${JSON.stringify(body)}'`);
  }
  return lines.join(" \\\n");
}

export const WELCOME_QR_DEFAULTS = {
  data: APP_URL,
  size: 256,
  format: "png" as const,
};

export function buildWelcomeQrCurl(apiKey: string, baseUrl = APP_URL): string {
  const url = `${baseUrl}/api/v1/qr?${new URLSearchParams({
    data: WELCOME_QR_DEFAULTS.data,
    size: String(WELCOME_QR_DEFAULTS.size),
    format: WELCOME_QR_DEFAULTS.format,
  })}`;
  return buildCurl("GET", url, {}, apiKey);
}

export function buildWelcomeQrCurlWithOutput(apiKey: string): string {
  return `curl -o qr.png \\\n${buildWelcomeQrCurl(apiKey).replace(/^curl /, "")}`;
}
