import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { ScreenshotLcpImage } from "@/components/pseo/ScreenshotLcpImage";
import { ScreenshotPreviewLazy } from "@/components/pseo/ScreenshotPreviewLazy";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";
import { getScreenshotTarget, getScreenshotTargets, getScreenshotTargetsByCategory } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getScreenshotLinks } from "@/lib/pseo/links";
import { COMMUNITY_TIPS, screenshotPageDataPoints } from "@/lib/pseo/templates";

const CATEGORY_HUBS = ["saas", "news", "ecommerce"] as const;

type Props = { params: Promise<{ site: string }> };

export async function generateStaticParams() {
  const sites = getScreenshotTargets().map((s) => ({ site: s.slug }));
  const hubs = CATEGORY_HUBS.map((c) => ({ site: c }));
  return [...hubs, ...sites];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site: slug } = await params;
  if (CATEGORY_HUBS.includes(slug as typeof CATEGORY_HUBS[number])) {
    return buildPseoMetadata({
      title: `${slug.charAt(0).toUpperCase() + slug.slice(1)} Website Screenshots`,
      description: `Screenshot API guides for ${slug} websites.`,
      path: `/screenshots/${slug}`,
    });
  }
  const t = getScreenshotTarget(slug);
  if (!t) return {};
  return buildPseoMetadata({
    title: `${t.name} Screenshot: Capture ${t.domain} via API`,
    description: `Screenshot ${t.domain} with ForgeKit. Load time ${t.loadTimeMs}ms, tech stack: ${t.techStack?.join(", ")}. API config tips included.`,
    path: `/screenshots/${slug}`,
  });
}

export default async function ScreenshotSitePage({ params }: Props) {
  const { site: slug } = await params;

  if (CATEGORY_HUBS.includes(slug as typeof CATEGORY_HUBS[number])) {
    const targets = getScreenshotTargetsByCategory(slug, 100);
    return (
      <PageShell
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Screenshots", path: "/screenshots" },
          { name: slug, path: `/screenshots/${slug}` },
        ]}
        title={`${slug.charAt(0).toUpperCase() + slug.slice(1)} Screenshots`}
        tldr={`${targets.length} ${slug} website screenshot guides with load time and tech stack data.`}
      >
        <ul className="columns-2 gap-4">
          {targets.map((t) => (
            <li key={t.slug}>
              <Link href={`/screenshots/${t.slug}`} className="text-accent hover:underline">
                {t.name}, {t.loadTimeMs}ms
              </Link>
            </li>
          ))}
        </ul>
      </PageShell>
    );
  }

  const target = getScreenshotTarget(slug);
  if (!target) notFound();

  const dataPoints = screenshotPageDataPoints(target);
  const schema = webApplication({
    name: `${target.name} Screenshot API`,
    description: `Capture screenshots of ${target.domain} programmatically.`,
    path: `/screenshots/${slug}`,
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Screenshots", path: "/screenshots" },
        { name: target.name, path: `/screenshots/${slug}` },
      ]}
      title={`Screenshot API for ${target.domain}`}
      tldr={`Capture ${target.domain} programmatically. Average load time ${target.loadTimeMs}ms. Built with ${target.techStack?.join(", ")}. Mobile score: ${target.mobileScore}/100.`}
      lastVerified="2026-02-01"
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getScreenshotLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
      demo={
        <div>
          <ScreenshotLcpImage
            domain={target.domain}
            slug={slug}
            alt={`Screenshot preview of ${target.domain}`}
          />
          <div className="mt-4">
            <Link
              href="/tools/screenshot"
              className="btn-primary pressable inline-block rounded-md px-5 py-2.5 text-sm font-medium"
            >
              Try the screenshot API
            </Link>
          </div>
        </div>
      }
    >
      <section>
        <h2>Site overview</h2>
        <p>
          {target.name} ({target.domain}) is a {target.category} site. ForgeKit captures pixel-perfect
          screenshots with configurable viewports, wait conditions, and ad blocking.
        </p>
        <ScreenshotPreviewLazy domain={target.domain} alt={`Live screenshot of ${target.domain}`} />
      </section>

      <section className="mt-8">
        <h2>Performance data</h2>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Metric</th>
              <th className="py-2 text-left">Value</th>
            </tr>
          </thead>
          <tbody>
            {dataPoints.map((dp) => (
              <tr key={dp.key} className="border-b border-border/50">
                <td className="py-2">{dp.key.replace(/_/g, " ")}</td>
                <td className="py-2">{typeof dp.value === "object" ? JSON.stringify(dp.value) : String(dp.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-8">
        <h2>Recommended API config</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{JSON.stringify({
          url: `https://${target.domain}`,
          width: 1280,
          height: 720,
          waitMs: 2000,
          blockAds: true,
        }, null, 2)}</pre>
        {target.configTips && (
          <ul className="mt-4">
            {target.configTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2>Tech stack detected</h2>
        <p>{target.techStack?.join(" · ")}</p>
      </section>

      <section className="mt-8">
        <h2>Community config tips</h2>
        <ul>
          {COMMUNITY_TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2>FAQ</h2>
        <div className="mt-4">
          <h3 className="font-semibold">How do I screenshot {target.domain}?</h3>
          <p className="text-muted">POST to /api/v1/screenshot with the URL and your API key. Returns a job ID for async processing.</p>
        </div>
        <div className="mt-4">
          <h3 className="font-semibold">Does it support mobile viewports?</h3>
          <p className="text-muted">Yes. Set width to 390 and height to 844 for iPhone 14 Pro dimensions.</p>
        </div>
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <LiveApiDemo
          endpoint="/api/v1/screenshot"
          fields={[
            {
              name: "url",
              label: "URL",
              defaultValue: `https://${target.domain}`,
              placeholder: `https://${target.domain}`,
            },
            { name: "width", label: "Width", defaultValue: "1280" },
          ]}
          title={`Capture ${target.domain}`}
        />
      </section>

      <section className="mt-8">
        <p>
          <Link href="/tools/screenshot" className="text-accent hover:underline">Live screenshot tool</Link>
          {" · "}
          <Link href={`/screenshots/${slug}`} className="text-accent hover:underline">Category: {target.category}</Link>
        </p>
      </section>
    </PageShell>
  );
}
