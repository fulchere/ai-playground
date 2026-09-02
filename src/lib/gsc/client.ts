import { GoogleAuth } from "google-auth-library";
import { getGscSiteUrl, parseServiceAccount } from "./config";

const GSC_READ_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const GSC_WRITE_SCOPE = "https://www.googleapis.com/auth/webmasters";

export async function getGscAccessToken(options?: { write?: boolean }): Promise<string | null> {
  const credentials = parseServiceAccount();
  if (!credentials) return null;

  const auth = new GoogleAuth({
    credentials,
    scopes: [options?.write ? GSC_WRITE_SCOPE : GSC_READ_SCOPE],
  });
  const client = await auth.getClient();
  const token = await client.getAccessToken();
  return token.token ?? null;
}

export async function gscFetch<T>(
  path: string,
  init?: RequestInit,
  options?: { write?: boolean },
): Promise<T> {
  const token = await getGscAccessToken(options);
  if (!token) {
    throw new Error("GSC not configured. Set GOOGLE_SERVICE_ACCOUNT_JSON");
  }

  const site = encodeURIComponent(getGscSiteUrl());
  const url = `https://www.googleapis.com/webmasters/v3/sites/${site}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GSC API ${res.status}: ${body.slice(0, 300)}`);
  }

  return res.json() as Promise<T>;
}

/** Search Console v1 API (URL Inspection). */
export async function gscV1Fetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await getGscAccessToken();
  if (!token) {
    throw new Error("GSC not configured. Set GOOGLE_SERVICE_ACCOUNT_JSON");
  }

  const url = `https://searchconsole.googleapis.com/v1${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GSC v1 API ${res.status}: ${body.slice(0, 300)}`);
  }

  return res.json() as Promise<T>;
}
