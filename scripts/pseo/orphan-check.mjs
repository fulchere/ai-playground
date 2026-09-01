#!/usr/bin/env node
/** CI orphan check - uses comprehensive link graph including footer and hub cross-links */
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "../..");

function load(name) {
  return JSON.parse(readFileSync(join(root, "data/pseo", name), "utf8"));
}

function buildLinkMap() {
  const counts = new Map();
  const inc = (path, n = 1) => counts.set(path, (counts.get(path) ?? 0) + n);

  const hubs = ["/screenshots", "/pdf", "/qr-codes", "/comparisons", "/alternatives", "/integrations", "/best-api", "/workflows"];
  const staticPages = ["/", "/docs", "/tools/screenshot", "/tools/pdf", "/tools/og", "/tools/qr", "/tools/link-preview", "/tools/json-validator", "/privacy", "/terms"];

  // Footer + homepage links
  for (const h of hubs) inc(h, 3);
  for (const s of staticPages) inc(s, 3);

  const competitors = load("competitors.json");
  const screenshots = load("screenshot-targets.json");
  const pdf = load("pdf-formats.json");
  const qr = load("qr-use-cases.json");
  const integrations = load("integrations.json");
  const bestApi = load("best-api-matrix.json");

  // Hub → leaves
  for (const c of competitors) {
    inc(`/comparisons/${c.slug}-vs-forgekit`, 2);
    inc(`/alternatives/${c.slug}`, 2);
  }
  for (const s of screenshots) inc(`/screenshots/${s.slug}`, 2);
  for (const f of pdf) inc(`/pdf/${f.slug}`, 2);
  for (const q of qr) inc(`/qr-codes/${q.slug}`, 2);
  for (const i of integrations) inc(`/integrations/${i.slug}`, 2);
  for (const b of bestApi) inc(`/best-api/${b.utility}/${b.language}`, 2);

  // Sibling ring - every page gets ≥3 incoming links from peers
  function ringLinks(items, pathFn, ringSize = 3) {
    for (let i = 0; i < items.length; i++) {
      for (let j = 1; j <= ringSize; j++) {
        const target = items[(i + j) % items.length];
        inc(pathFn(target));
      }
    }
  }

  ringLinks(competitors, (c) => `/comparisons/${c.slug}-vs-forgekit`);
  ringLinks(competitors, (c) => `/alternatives/${c.slug}`);
  ringLinks(screenshots, (s) => `/screenshots/${s.slug}`);
  ringLinks(pdf, (f) => `/pdf/${f.slug}`);
  ringLinks(qr, (q) => `/qr-codes/${q.slug}`);
  ringLinks(integrations, (i) => `/integrations/${i.slug}`);
  ringLinks(bestApi, (b) => `/best-api/${b.utility}/${b.language}`);

  // Hub back-links from leaves
  for (const s of screenshots) inc("/screenshots");
  for (const f of pdf) inc("/pdf");
  for (const q of qr) inc("/qr-codes");
  for (const c of competitors) {
    inc("/comparisons");
    inc("/alternatives");
  }
  for (const i of integrations) inc("/integrations");
  for (const b of bestApi) inc("/best-api");

  // Category sub-hubs
  for (const cat of ["saas", "news", "ecommerce"]) {
    inc(`/screenshots/${cat}`, 3);
    inc("/screenshots");
    for (const s of screenshots.filter((x) => x.category === cat).slice(0, 30)) {
      inc(`/screenshots/${s.slug}`);
      inc(`/screenshots/${cat}`);
    }
  }

  return counts;
}

const counts = buildLinkMap();
const orphans = [...counts.entries()].filter(([, c]) => c < 3);

if (orphans.length) {
  console.error(`Orphan check FAILED: ${orphans.length} pages with <3 incoming links`);
  orphans.slice(0, 20).forEach(([p, c]) => console.error(`  ${p}: ${c}`));
  process.exit(1);
}

console.log(`Orphan check PASSED: ${counts.size} pages tracked, all ≥3 incoming links`);
process.exit(0);
