import { gscFetch } from "./client";

export type GscSitemapEntry = {
  path: string;
  lastSubmitted: string | null;
  lastDownloaded: string | null;
  isPending: boolean;
  isSitemapsIndex: boolean;
  errors: number;
  warnings: number;
  submittedUrls: number;
};

type SitemapResource = {
  path?: string;
  lastSubmitted?: string;
  lastDownloaded?: string;
  isPending?: boolean;
  isSitemapsIndex?: boolean;
  errors?: number;
  warnings?: number;
  contents?: Array<{ type?: string; submitted?: number }>;
};

type SitemapsListResponse = {
  sitemap?: SitemapResource[];
};

export async function fetchGscSitemaps(): Promise<GscSitemapEntry[]> {
  const data = await gscFetch<SitemapsListResponse>("/sitemaps");
  return (data.sitemap ?? []).map((s) => ({
    path: s.path ?? "",
    lastSubmitted: s.lastSubmitted ?? null,
    lastDownloaded: s.lastDownloaded ?? null,
    isPending: s.isPending ?? false,
    isSitemapsIndex: s.isSitemapsIndex ?? false,
    errors: s.errors ?? 0,
    warnings: s.warnings ?? 0,
    submittedUrls: (s.contents ?? []).reduce(
      (sum, c) => sum + (c.submitted ?? 0),
      0,
    ),
  }));
}

/** Resubmit sitemap feed URL to Google Search Console. */
export async function submitGscSitemap(feedPath: string): Promise<GscSitemapEntry[]> {
  const encodedFeed = encodeURIComponent(feedPath);
  await gscFetch(`/sitemaps/${encodedFeed}`, { method: "PUT" }, { write: true });
  return fetchGscSitemaps();
}
