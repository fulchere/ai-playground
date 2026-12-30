#!/usr/bin/env node
/**
 * Enqueue screenshot slugs for background capture.
 * Usage:
 *   npm run pseo:enqueue-shot-seed -- --tier T0
 *   npm run pseo:enqueue-shot-seed -- --slug github-com
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnvLocal, getSql, enqueueShotSeed } from "../pg.mjs";

loadEnvLocal();

const T0_SLUGS = [
  "github-com",
  "google-com",
  "stripe-com",
  "notion-so",
  "vercel-com",
  "shopify-com",
  "amazon-com",
  "nytimes-com",
  "bbc-com",
  "reddit-com",
  "linkedin-com",
  "twitter-com",
  "netflix-com",
  "airbnb-com",
  "spotify-com",
  "figma-com",
  "slack-com",
  "dropbox-com",
  "cloudflare-com",
  "openai-com",
  "anthropic-com",
  "linear-app",
  "supabase-com",
  "tailwindcss-com",
  "nextjs-org",
  "react-dev",
  "npmjs-com",
  "stackoverflow-com",
  "medium-com",
  "producthunt-com",
];

function parseArgs() {
  const args = process.argv.slice(2);
  let tier = "T0";
  let slug = null;
  let limit = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--tier" && args[i + 1]) tier = args[++i];
    if (args[i] === "--slug" && args[i + 1]) slug = args[++i];
    if (args[i] === "--limit" && args[i + 1]) limit = Number(args[++i]);
  }
  return { tier, slug, limit };
}

function targetUrl(domain) {
  return domain.startsWith("http") ? domain : `https://${domain}`;
}

async function main() {
  const sql = getSql();
  try {
    const { tier, slug, limit } = parseArgs();
    const targetsPath = resolve(process.cwd(), "data/pseo/screenshot-targets.json");
    const targets = JSON.parse(readFileSync(targetsPath, "utf8"));

    const bySlug = new Map(targets.map((t) => [t.slug, t]));
    let slugs = [];

    if (slug) {
      slugs = [slug];
    } else if (tier === "T0") {
      slugs = T0_SLUGS.filter((s) => bySlug.has(s));
    } else {
      slugs = targets.map((t) => t.slug);
      if (limit) slugs = slugs.slice(0, limit);
    }

    let enqueued = 0;
    for (const s of slugs) {
      const t = bySlug.get(s);
      if (!t) continue;
      const priority = tier === "T0" ? 1000 : 100;
      try {
        await enqueueShotSeed(sql, {
          slug: s,
          targetUrl: targetUrl(t.domain),
          priorityScore: priority,
          tier,
        });
        enqueued++;
      } catch (err) {
        console.error(s, err.message);
      }
    }

    console.log(JSON.stringify({ ok: true, tier, enqueued, slugs: slugs.length }));
  } finally {
    await sql.end();
  }
}

main();
