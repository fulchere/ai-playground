import { HUB_PATHS } from "@/lib/pseo/data";
import { SCREENSHOT_CATEGORY_HUBS } from "@/lib/pseo/template-priority";
import { pathsToIndexNowUrls, pingIndexNow, type IndexNowResult } from "@/lib/pseo/indexnow";

/** Hub + marketing URLs pinged after production deploy (not individual pSEO spokes). */
export const DEPLOY_INDEXNOW_PATHS = [
  "/",
  "/docs",
  "/benchmarks/screenshot-api",
  ...HUB_PATHS,
  ...SCREENSHOT_CATEGORY_HUBS,
] as const;

export function getDeployIndexNowUrls(): string[] {
  return pathsToIndexNowUrls([...DEPLOY_INDEXNOW_PATHS]);
}

export async function pingDeployIndexNow(): Promise<IndexNowResult> {
  return pingIndexNow(getDeployIndexNowUrls());
}
