import Link from "next/link";
import { getCommercialDiscoveryLinks } from "@/lib/pseo/commercial-discovery";

const linkClass =
  "text-sm text-muted underline-offset-4 hover:text-foreground hover:underline";

/** High-intent commercial links for crawl priority from indexed hub pages. */
export function CommercialDiscoveryLinks({ className = "" }: { className?: string }) {
  const { competitors, bestApi, integrations } = getCommercialDiscoveryLinks();

  return (
    <section className={className} aria-labelledby="commercial-guides-heading">
      <h2 id="commercial-guides-heading" className="text-lg font-semibold">
        API guides & comparisons
      </h2>
      <p className="mt-1 text-sm text-muted">
        High-intent pages for choosing screenshot, PDF, and developer utility APIs.
      </p>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <h3 className="text-sm font-medium text-foreground">Comparisons</h3>
          <ul className="mt-2 space-y-1">
            {competitors.map((c) => (
              <li key={c.slug}>
                <Link href={`/comparisons/${c.slug}-vs-forgekit`} className={linkClass}>
                  {c.name} vs ForgeKit
                </Link>
              </li>
            ))}
            <li>
              <Link href="/comparisons" className={linkClass}>
                All comparisons →
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-medium text-foreground">Best API guides</h3>
          <ul className="mt-2 space-y-1">
            {bestApi.map((e) => (
              <li key={`${e.utility}-${e.language}`}>
                <Link href={`/best-api/${e.utility}/${e.language}`} className={linkClass}>
                  {e.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/best-api" className={linkClass}>
                All best API guides →
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-medium text-foreground">Integrations</h3>
          <ul className="mt-2 space-y-1">
            {integrations.map((i) => (
              <li key={i.slug}>
                <Link href={`/integrations/${i.slug}`} className={linkClass}>
                  {i.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/integrations" className={linkClass}>
                All integrations →
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
