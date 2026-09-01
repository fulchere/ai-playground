#!/usr/bin/env node
/**
 * Enqueue screenshot slugs for background capture.
 * Usage:
 *   npm run pseo:enqueue-shot-seed -- --tier T0
 *   npm run pseo:enqueue-shot-seed -- --slug github-com
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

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
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, key);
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
    const { error } = await supabase.rpc("pseo_shot_seed_enqueue", {
      p_slug: s,
      p_target_url: targetUrl(t.domain),
      p_priority_score: priority,
      p_tier: tier,
    });
    if (error) {
      console.error(s, error.message);
    } else {
      enqueued++;
    }
  }

  console.log(JSON.stringify({ ok: true, tier, enqueued, slugs: slugs.length }));
}

main();
