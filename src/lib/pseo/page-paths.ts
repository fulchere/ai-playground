import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { APP_URL } from "@/lib/seo/constants";
import { getAllPublishedSlugs, HUB_PATHS } from "@/lib/pseo/data";

export type PublishedPagePath = {
  path: string;
  template: string;
  url: string;
  priority: boolean;
  updatedAt?: string;
};

const PRIORITY_TEMPLATES = new Set(["hub", "comparison", "alternative", "best_api", "pdf", "integration"]);

export async function getPublishedPagePaths(): Promise<PublishedPagePath[]> {
  if (isSupabaseServiceConfigured()) {
    try {
      const supabase = createServiceClient();
      const { data, error } = await supabase
        .from("pages")
        .select("template, attributes, updated_at")
        .eq("status", "published");

      if (!error && data?.length) {
        const paths: PublishedPagePath[] = [];
        for (const row of data) {
          const attrs = row.attributes as { path?: string } | null;
          const path = attrs?.path;
          if (!path) continue;
          const template = row.template as string;
          paths.push({
            path,
            template,
            url: `${APP_URL}${path}`,
            priority: PRIORITY_TEMPLATES.has(template),
            updatedAt: row.updated_at as string | undefined,
          });
        }
        return paths;
      }
    } catch {
      // fall through to JSON
    }
  }

  const entries = getAllPublishedSlugs();
  const hubPaths = HUB_PATHS.map((path) => ({
    path,
    template: "hub" as const,
    url: `${APP_URL}${path}`,
    priority: true,
  }));

  const spokePaths = entries.map((e) => ({
    path: e.path,
    template: e.template,
    url: `${APP_URL}${e.path}`,
    priority: PRIORITY_TEMPLATES.has(e.template),
  }));

  return [...hubPaths, ...spokePaths];
}
