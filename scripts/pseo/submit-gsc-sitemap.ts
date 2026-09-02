#!/usr/bin/env npx tsx
/**
 * Resubmit sitemap to Google Search Console (post-deploy automation).
 * Usage: npm run pseo:submit-sitemap
 */
import { isGscConfigured } from "../../src/lib/gsc/config";
import { submitGscSitemap } from "../../src/lib/gsc/sitemaps";

const SITEMAP_URL =
  process.env.GSC_SITEMAP_URL?.trim() ?? "https://useforgekit.dev/sitemap.xml";

async function main() {
  if (!isGscConfigured()) {
    console.log(JSON.stringify({ ok: true, skipped: "gsc_not_configured" }));
    return;
  }

  const sitemaps = await submitGscSitemap(SITEMAP_URL);
  const match = sitemaps.find((s) => s.path === SITEMAP_URL);
  console.log(
    JSON.stringify(
      {
        ok: true,
        feedPath: SITEMAP_URL,
        lastSubmitted: match?.lastSubmitted ?? null,
        errors: match?.errors ?? 0,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
