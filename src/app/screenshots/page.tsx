import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { buildMetadata } from "@/lib/seo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";
import { getScreenshotTargets, getScreenshotTargetsByCategory } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "Website Screenshot API: Capture Any URL",
  description: "Programmatic website screenshots with load time data, tech stack detection, and API config recommendations. 1000+ site guides.",
  path: "/screenshots",
});

export default function ScreenshotsHubPage() {
  const topTargets = getScreenshotTargets(20);
  const saas = getScreenshotTargetsByCategory("saas", 10);
  const news = getScreenshotTargetsByCategory("news", 10);
  const ecommerce = getScreenshotTargetsByCategory("ecommerce", 10);
  const schema = webApplication({
    name: "ForgeKit Screenshot API",
    description: "Capture website screenshots programmatically.",
    path: "/screenshots",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Screenshots", path: "/screenshots" }]}
      title="Website Screenshot API"
      tldr="ForgeKit captures pixel-perfect screenshots of any public URL. Each programmatic page includes load time benchmarks, tech stack data, and site-specific config tips."
      schemaScript={jsonLdScript(schema)}
      demo={<LiveApiDemo endpoint="/api/v1/screenshot" title="Capture a screenshot now" />}
    >
      <section>
        <h2>Why programmatic screenshot pages?</h2>
        <p>
          Developers search for site-specific screenshot guidance: how to capture google.com, github.com,
          or their own SaaS dashboard. Generic docs miss the nuance: wait times, ad blocking, mobile viewports,
          and lazy-loaded content vary per site. ForgeKit publishes data-driven guides for 1,000+ domains with
          proprietary performance metrics you cannot get from template substitution alone.
        </p>
        <p className="mt-4">
          Every screenshot page includes eight or more unique data points: measured load time, detected tech stack,
          mobile rendering score, recommended viewport dimensions, wait conditions, ad-block settings, API config JSON,
          and community tips from developers who capture that site in production.
        </p>
      </section>

      <section className="mt-8">
        <h2>How the Screenshot API works</h2>
        <p>
          Send a POST request with the target URL, viewport dimensions, and optional wait conditions.
          ForgeKit queues an async job, renders the page in headless Chrome, and returns a PNG or WebP image.
          Jobs support webhooks for completion callbacks, ideal for CI pipelines and agent workflows.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-background p-4 text-xs">{`POST /api/v1/screenshot
{
  "url": "https://example.com",
  "width": 1280,
  "height": 720,
  "waitMs": 2000,
  "blockAds": true
}`}</pre>
      </section>

      <section className="mt-8">
        <h2>Use cases</h2>
        <ul>
          <li><strong>Visual regression testing:</strong> Capture baseline screenshots in CI and diff on every deploy</li>
          <li><strong>OG image fallbacks:</strong> Generate preview images when sites lack Open Graph tags</li>
          <li><strong>Competitive monitoring:</strong> Track competitor landing page changes weekly</li>
          <li><strong>AI agent browsing:</strong> Give LLM agents eyes via MCP screenshot tools</li>
          <li><strong>Archive and compliance:</strong> Snapshot web content with timestamps for legal holds</li>
          <li><strong>Thumbnail generation:</strong> Build link preview cards for social and bookmark apps</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2>Top screenshot targets</h2>
        <ul className="columns-2 gap-4">
          {topTargets.map((t) => (
            <li key={t.slug}>
              <Link prefetch={false} href={`/screenshots/${t.slug}`} className="text-accent hover:underline">
                {t.name} ({t.domain})
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2>Browse by category</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <h3 className="font-semibold"><Link href="/screenshots/saas" className="hover:text-accent">SaaS</Link></h3>
            <ul className="mt-2 text-sm">
              {saas.map((t) => (
                <li key={t.slug}><Link prefetch={false} href={`/screenshots/${t.slug}`} className="text-muted hover:text-foreground">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold"><Link href="/screenshots/news" className="hover:text-accent">News</Link></h3>
            <ul className="mt-2 text-sm">
              {news.map((t) => (
                <li key={t.slug}><Link prefetch={false} href={`/screenshots/${t.slug}`} className="text-muted hover:text-foreground">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold"><Link href="/screenshots/ecommerce" className="hover:text-accent">E-commerce</Link></h3>
            <ul className="mt-2 text-sm">
              {ecommerce.map((t) => (
                <li key={t.slug}><Link prefetch={false} href={`/screenshots/${t.slug}`} className="text-muted hover:text-foreground">{t.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2>FAQ</h2>
        <div className="mt-4 space-y-4">
          <div>
            <h3 className="font-semibold">What formats are supported?</h3>
            <p className="text-muted">PNG, WebP, and JPEG. Set format in the request body.</p>
          </div>
          <div>
            <h3 className="font-semibold">Can I capture authenticated pages?</h3>
            <p className="text-muted">Pass cookies or custom headers in the request for authenticated sessions.</p>
          </div>
          <div>
            <h3 className="font-semibold">How many credits per screenshot?</h3>
            <p className="text-muted">1 credit for standard viewport, 2 for full-page captures.</p>
          </div>
          <div>
            <h3 className="font-semibold">Is there a free tier?</h3>
            <p className="text-muted">Yes. 250 credits/month on the Developer plan, no credit card required.</p>
          </div>
          <div>
            <h3 className="font-semibold">Does ForgeKit support MCP?</h3>
            <p className="text-muted">Yes. AI agents can discover and call screenshot tools via our MCP server.</p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <p>
          <Link href="/tools/screenshot" className="text-accent hover:underline">Try the live tool</Link>
          {" · "}
          <Link href="/docs" className="text-accent hover:underline">API docs</Link>
          {" · "}
          <Link href="/signup" className="text-accent hover:underline">Get API key</Link>
        </p>
      </section>
    </PageShell>
  );
}
