import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { APP_URL } from "@/lib/seo/constants";
import { getAllPublishedSlugs, HUB_PATHS } from "@/lib/pseo/data";

export type PublishedPagePath = {
  path: string;
  template: string;
  url: string;
  priority: boolean;
};

const PRIORITY_TEMPLATES = new Set(["hub", "comparison", "alternative"]);

export async function getPublishedPagePaths(): Promise<PublishedPagePath[]> {
  if (isSupabaseServiceConfigured()) {
    try {
      const supabase = createServiceClient();
      const { data, error } = await supabase
        .from("pages")
        .select("template, attributes")
        .eq("status", "published");

      if (!error && data?.length) {
        return data
          .map((row) => {
            const attrs = row.attributes as { path?: string } | null;
            const path = attrs?.path;
            if (!path) return null;
            const template = row.template as string;
            return {
              path,
              template,
              url: `${APP_URL}${path}`,
              priority: PRIORITY_TEMPLATES.has(template),
            };
          })
          .filter((x): x is PublishedPagePath => x !== null);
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
