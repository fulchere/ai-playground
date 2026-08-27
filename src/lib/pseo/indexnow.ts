import { APP_URL } from "@/lib/seo/constants";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_BATCH = 500;

export type IndexNowResult = {
  ok: boolean;
  status: number;
  urlCount: number;
  skipped?: string;
};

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

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return { ok: res.ok, status: res.status, urlCount: unique.length };
}

export function pathsToIndexNowUrls(paths: string[]): string[] {
  return paths.map((path) => `${APP_URL}${path.startsWith("/") ? path : `/${path}`}`);
}
