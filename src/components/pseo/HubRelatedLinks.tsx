import Link from "next/link";
import type { InternalLink } from "@/lib/pseo/types";

const HUB_EDITORIAL: Record<string, InternalLink[]> = {
  screenshots: [
    { href: "/tools/screenshot", title: "Screenshot Tool", anchorText: "Try the live screenshot tool", type: "editorial" },
    { href: "/comparisons", title: "Comparisons", anchorText: "Browse API comparisons", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  pdf: [
    { href: "/tools/pdf", title: "PDF Tool", anchorText: "Try the PDF tool", type: "editorial" },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  qr: [
    { href: "/tools/qr", title: "QR Tool", anchorText: "Try the QR generator", type: "editorial" },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  comparisons: [
    { href: "/alternatives", title: "Alternatives", anchorText: "Migration guides", type: "editorial" },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  alternatives: [
    { href: "/comparisons", title: "Comparisons", anchorText: "Side-by-side comparisons", type: "editorial" },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  integrations: [
    { href: "/workflows", title: "Workflows", anchorText: "Workflow templates", type: "editorial" },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  best_api: [
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/integrations", title: "Integrations", anchorText: "Integration guides", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  workflows: [
    { href: "/integrations", title: "Integrations", anchorText: "Integration guides", type: "editorial" },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
};

export function getHubEditorialLinks(hub: string): InternalLink[] {
  return HUB_EDITORIAL[hub] ?? [];
}

export function HubRelatedLinks({ hub }: { hub: string }) {
  const links = getHubEditorialLinks(hub);
  if (links.length === 0) return null;
  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="text-lg font-semibold">Related</h2>
      <ul className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-accent hover:underline">
              {link.anchorText}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
