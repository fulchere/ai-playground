import { unstable_cache } from "next/cache";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import type { PageStatus } from "./types";
import type { InternalLink } from "./types";

const CACHE_TAG = "pseo-page-status";

async function loadStatusByPath(): Promise<Record<string, PageStatus>> {
  if (!isSupabaseServiceConfigured()) return {};

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("pages")
      .select("status, attributes");

    if (error || !data) return {};

    const record: Record<string, PageStatus> = {};
    for (const row of data) {
      const path = (row.attributes as { path?: string } | null)?.path;
      if (path) record[path] = row.status as PageStatus;
    }
    return record;
  } catch {
    return {};
  }
}

const getStatusByPathCached = unstable_cache(loadStatusByPath, ["pseo-status-by-path"], {
  revalidate: 300,
  tags: [CACHE_TAG],
});

async function getStatusByPath(): Promise<Record<string, PageStatus>> {
  if (process.env.PSEO_CLI === "1") return loadStatusByPath();
  return getStatusByPathCached();
}

export async function getPageDbStatus(path: string): Promise<PageStatus | null> {
  const record = await getStatusByPath();
  return record[path] ?? null;
}

export async function getPublishedPathSet(): Promise<Set<string> | null> {
  const record = await getStatusByPath();
  const entries = Object.entries(record);
  if (entries.length === 0) return null;

  const published = new Set<string>();
  for (const [path, status] of entries) {
    if (status === "published") published.add(path);
  }
  return published;
}

export async function filterPublishedLinks(links: InternalLink[]): Promise<InternalLink[]> {
  const published = await getPublishedPathSet();
  if (!published) return links;

  return links.filter((link) => link.type === "hub" || published.has(link.href));
}

export async function isDraftPage(path: string): Promise<boolean> {
  const status = await getPageDbStatus(path);
  return status === "draft";
}

export async function isNoindexPage(path: string): Promise<boolean> {
  const status = await getPageDbStatus(path);
  return status === "noindex" || status === "archived";
}
