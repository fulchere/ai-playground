import { readFileSync } from "fs";
import { isAbsolute, resolve } from "path";

export type GscServiceAccount = {
  client_email: string;
  private_key: string;
};

/** Domain property format for useforgekit.dev */
export const DEFAULT_GSC_SITE = "sc-domain:useforgekit.dev";

export function isGscConfigured(): boolean {
  return Boolean(parseServiceAccount());
}

export function getGscSiteUrl(): string {
  return process.env.GSC_SITE_URL?.trim() || DEFAULT_GSC_SITE;
}

export function parseServiceAccount(): GscServiceAccount | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;

  try {
    if (raw.startsWith("{")) {
      const parsed = JSON.parse(raw) as GscServiceAccount;
      if (parsed.client_email && parsed.private_key) return parsed;
      return null;
    }
    if (process.env.NODE_ENV !== "development") {
      return null;
    }
    const path = isAbsolute(raw)
      ? raw
      : resolve(/* turbopackIgnore: true */ process.cwd(), raw);
    const parsed = JSON.parse(readFileSync(path, "utf8")) as GscServiceAccount;
    if (parsed.client_email && parsed.private_key) return parsed;
    return null;
  } catch {
    return null;
  }
}
