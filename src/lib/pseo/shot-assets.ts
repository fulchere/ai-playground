/**
 * Seeded CDN shot assets for pSEO LCP.
 * Populated via `npm run pseo:export-shot-assets` after shot_seed_queue completes.
 * Runtime DB fallback in resolvePseoShotAsset() during active seeding.
 */
export type PseoShotAsset = {
  displayUrl: string;
  thumbUrl?: string;
  lqip: string;
};

const SHOT_ASSETS: Record<string, PseoShotAsset> = {};

export function getPseoShotAsset(slug: string): PseoShotAsset | null {
  return SHOT_ASSETS[slug] ?? null;
}

export function hasRealShotAsset(slug: string): boolean {
  return slug in SHOT_ASSETS;
}

export function listSeededShotSlugs(): string[] {
  return Object.keys(SHOT_ASSETS);
}
