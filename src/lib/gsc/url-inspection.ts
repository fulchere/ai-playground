import { gscV1Fetch } from "./client";
import { getGscSiteUrl } from "./config";
import { templateFromPageUrl } from "./segments";

export type UrlInspectionResult = {
  url: string;
  path: string;
  template: string | null;
  verdict: string | null;
  coverageState: string | null;
  indexingState: string | null;
  robotsTxtState: string | null;
  pageFetchState: string | null;
  googleCanonical: string | null;
  userCanonical: string | null;
  lastCrawlTime: string | null;
  richResultsVerdict: string | null;
  richResultTypes: string[];
};

type InspectApiResponse = {
  inspectionResult?: {
    indexStatusResult?: {
      verdict?: string;
      coverageState?: string;
      indexingState?: string;
      robotsTxtState?: string;
      pageFetchState?: string;
      googleCanonical?: string;
      userCanonical?: string;
      lastCrawlTime?: string;
    };
    richResultsResult?: {
      verdict?: string;
      detectedItems?: Array<{ richResultType?: string }>;
    };
  };
};

export async function inspectUrl(url: string): Promise<UrlInspectionResult> {
  const data = await gscV1Fetch<InspectApiResponse>("/urlInspection/index:inspect", {
    method: "POST",
    body: JSON.stringify({
      inspectionUrl: url,
      siteUrl: getGscSiteUrl(),
      languageCode: "en-US",
    }),
  });

  const index = data.inspectionResult?.indexStatusResult;
  const rich = data.inspectionResult?.richResultsResult;
  let path = url;
  try {
    path = new URL(url).pathname;
  } catch {
    // keep full url
  }

  return {
    url,
    path,
    template: templateFromPageUrl(url),
    verdict: index?.verdict ?? null,
    coverageState: index?.coverageState ?? null,
    indexingState: index?.indexingState ?? null,
    robotsTxtState: index?.robotsTxtState ?? null,
    pageFetchState: index?.pageFetchState ?? null,
    googleCanonical: index?.googleCanonical ?? null,
    userCanonical: index?.userCanonical ?? null,
    lastCrawlTime: index?.lastCrawlTime ?? null,
    richResultsVerdict: rich?.verdict ?? null,
    richResultTypes: (rich?.detectedItems ?? [])
      .map((d) => d.richResultType)
      .filter((t): t is string => Boolean(t)),
  };
}

export type InspectProgressEvent = {
  index: number;
  total: number;
  url: string;
  verdict: string | null;
  coverageState: string | null;
};

export async function inspectUrlsBatch(
  urls: string[],
  delayMs = 150,
  onProgress?: (event: InspectProgressEvent) => void,
): Promise<UrlInspectionResult[]> {
  const results: UrlInspectionResult[] = [];
  const total = urls.length;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i]!;
    const result = await inspectUrl(url);
    results.push(result);
    onProgress?.({
      index: i + 1,
      total,
      url: result.path,
      verdict: result.verdict,
      coverageState: result.coverageState,
    });
    if (delayMs > 0 && i < urls.length - 1) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return results;
}

export function canonicalsMismatch(result: UrlInspectionResult): boolean {
  if (!result.googleCanonical || !result.userCanonical) return false;
  return (
    result.googleCanonical.replace(/\/$/, "") !==
    result.userCanonical.replace(/\/$/, "")
  );
}

export const STALE_CRAWL_DAYS = 30;

export function isStaleCrawl(lastCrawlTime: string | null): boolean {
  if (!lastCrawlTime) return true;
  const crawl = new Date(lastCrawlTime);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - STALE_CRAWL_DAYS);
  return crawl < cutoff;
}

export const FETCH_ERROR_STATES = new Set([
  "SOFT_404",
  "NOT_FOUND",
  "SERVER_ERROR",
  "REDIRECT_ERROR",
  "ACCESS_DENIED",
  "ACCESS_FORBIDDEN",
  "BLOCKED_4XX",
  "INTERNAL_CRAWL_ERROR",
  "INVALID_URL",
  "BLOCKED_ROBOTS_TXT",
]);
