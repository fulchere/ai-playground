import { cache } from "react";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { getAllPublishedSlugs, HUB_PATHS, STATIC_PATHS } from "@/lib/pseo/data";

export type PseoDbStats = {
  source: "database" | "json_fallback";
  totalPages: number;
  published: number;
  noindex: number;
  lastUpdated: string | null;
  byTemplate: Record<string, { published: number; noindex: number; draft: number }>;
  linkCount: number;
  dataPointCount: number;
  competitorCount: number;
};

async function fetchPseoDbStats(): Promise<PseoDbStats> {
  if (!isSupabaseServiceConfigured()) {
    return jsonFallbackStats();
  }

  try {
    const supabase = createServiceClient();

    const [pagesRes, linksRes, dpRes, compRes] = await Promise.all([
      supabase.from("pages").select("template, status"),
      supabase.from("page_links").select("id", { count: "exact", head: true }),
      supabase.from("page_data_points").select("id", { count: "exact", head: true }),
      supabase.from("competitors").select("id", { count: "exact", head: true }),
    ]);

    if (pagesRes.error) throw pagesRes.error;

    const byTemplate: PseoDbStats["byTemplate"] = {};
    let published = 0;
    let noindex = 0;

    for (const row of pagesRes.data ?? []) {
      const t = row.template as string;
      const s = row.status as string;
      if (!byTemplate[t]) byTemplate[t] = { published: 0, noindex: 0, draft: 0 };
      if (s === "published") { byTemplate[t].published++; published++; }
      else if (s === "noindex") { byTemplate[t].noindex++; noindex++; }
      else byTemplate[t].draft++;
    }

    const { data: lastRow } = await supabase
      .from("pages")
      .select("updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .single();

    return {
      source: "database",
      totalPages: pagesRes.data?.length ?? 0,
      published,
      noindex,
      lastUpdated: lastRow?.updated_at ?? null,
      byTemplate,
      linkCount: linksRes.count ?? 0,
      dataPointCount: dpRes.count ?? 0,
      competitorCount: compRes.count ?? 0,
    };
  } catch {
    return jsonFallbackStats();
  }
}

export const getPseoDbStats = cache(fetchPseoDbStats);

function jsonFallbackStats(): PseoDbStats {
  const slugs = getAllPublishedSlugs();
  const byTemplate: PseoDbStats["byTemplate"] = {};
  for (const e of slugs) {
    if (!byTemplate[e.template]) byTemplate[e.template] = { published: 0, noindex: 0, draft: 0 };
    byTemplate[e.template].published++;
  }
  return {
    source: "json_fallback",
    totalPages: slugs.length + HUB_PATHS.length,
    published: slugs.length + HUB_PATHS.length,
    noindex: 0,
    lastUpdated: null,
    byTemplate,
    linkCount: 0,
    dataPointCount: 0,
    competitorCount: 0,
  };
}

export function getJsonIndexableTotal(): number {
  return getAllPublishedSlugs().length + HUB_PATHS.length + STATIC_PATHS.length;
}
