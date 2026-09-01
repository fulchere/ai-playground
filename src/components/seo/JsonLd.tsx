import { siteGraph, jsonLdScript } from "@/lib/seo/schema";

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScript(siteGraph()) }}
    />
  );
}
