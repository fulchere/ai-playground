import { getBestApiEntries, getCompetitors, getIntegrations } from "./data";

export const COMMERCIAL_DISCOVERY_LIMITS = {
  competitors: 10,
  bestApi: 10,
  integrations: 6,
} as const;

export function getCommercialDiscoveryLinks() {
  return {
    competitors: getCompetitors().slice(0, COMMERCIAL_DISCOVERY_LIMITS.competitors),
    bestApi: getBestApiEntries().slice(0, COMMERCIAL_DISCOVERY_LIMITS.bestApi),
    integrations: getIntegrations().slice(0, COMMERCIAL_DISCOVERY_LIMITS.integrations),
  };
}

/** Paths linked from `/` and `/docs` via CommercialDiscoveryLinks. */
export function getCommercialDiscoveryPaths(): string[] {
  const { competitors, bestApi, integrations } = getCommercialDiscoveryLinks();
  return [
    ...competitors.map((c) => `/comparisons/${c.slug}-vs-forgekit`),
    ...bestApi.map((e) => `/best-api/${e.utility}/${e.language}`),
    ...integrations.map((i) => `/integrations/${i.slug}`),
    "/comparisons",
    "/best-api",
    "/integrations",
  ];
}
