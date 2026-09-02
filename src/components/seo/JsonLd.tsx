import { siteGraph, jsonLdScript } from "@/lib/seo/schema";
import { getOrganizationSameAs } from "@/lib/seo/organization-same-as";

export function JsonLd() {
  const sameAs = getOrganizationSameAs();
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScript(siteGraph(sameAs.length ? { sameAs } : undefined)) }}
    />
  );
}
