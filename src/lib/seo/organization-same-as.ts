/**
 * Organization sameAs URLs — add only after profile is live and URL verified.
 * Priority order for entity resolution: Wikidata > LinkedIn > Crunchbase > GitHub.
 */
export const ORGANIZATION_SAME_AS: string[] = [
  // Live / submitted (uncomment when public URL confirmed):
  // "https://www.g2.com/products/forgekit",
  // "https://www.saashub.com/forgekit",
  // P0 indexation — submit then uncomment:
  // "https://www.postman.com/forgekit",
  // "https://github.com/forgekit",
  // "https://www.crunchbase.com/organization/forgekit",
  // "https://stackshare.io/forgekit",
  // "https://www.linkedin.com/company/forgekit",
];

export function getOrganizationSameAs(): string[] {
  return ORGANIZATION_SAME_AS.filter(Boolean);
}
