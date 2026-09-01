/**
 * Seeded CDN shot assets for pSEO LCP.
 * Keys are screenshot target slugs; values point at immutable R2 objects.
 * Until background capture seeds R2, this map stays empty and pages use posters.
 */
export type PseoShotAsset = {
  displayUrl: string;
  thumbUrl?: string;
  lqip: string;
};

const SHOT_ASSETS: Record<string, PseoShotAsset> = {
  // Populated when background capture seeds R2, e.g.:
  // github: {
  //   displayUrl: "https://cdn.useforgekit.dev/shots/public/<hash>/display.webp",
  //   lqip: "data:image/webp;base64,...",
  // },
};

export function getPseoShotAsset(slug: string): PseoShotAsset | null {
  return SHOT_ASSETS[slug] ?? null;
}

export function hasRealShotAsset(slug: string): boolean {
  return slug in SHOT_ASSETS;
}
