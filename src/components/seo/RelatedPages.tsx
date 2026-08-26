import Link from "next/link";
import type { InternalLink } from "@/lib/pseo/types";

export function RelatedPages({
  links,
  title = "Related pages",
}: {
  links: InternalLink[];
  title?: string;
}) {
  if (links.length === 0) return null;

  const grouped = {
    hub: links.filter((l) => l.type === "hub"),
    sibling: links.filter((l) => l.type === "sibling"),
    cross_category: links.filter((l) => l.type === "cross_category"),
    editorial: links.filter((l) => l.type === "editorial"),
  };

  return (
    <aside className="mt-12 rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {grouped.hub.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Hub</p>
          <ul className="mt-2 space-y-1">
            {grouped.hub.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-accent hover:underline">
                  {link.anchorText}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {grouped.sibling.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Similar pages</p>
          <ul className="mt-2 space-y-1">
            {grouped.sibling.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm hover:text-accent hover:underline">
                  {link.anchorText}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {grouped.cross_category.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Cross-category</p>
          <ul className="mt-2 space-y-1">
            {grouped.cross_category.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm hover:text-accent hover:underline">
                  {link.anchorText}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {grouped.editorial.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Resources</p>
          <ul className="mt-2 space-y-1">
            {grouped.editorial.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm hover:text-accent hover:underline">
                  {link.anchorText}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
