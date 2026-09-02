#!/usr/bin/env node
/**
 * CI gate: brotlied client JS budgets after `npm run build`.
 *
 * - Eager chunks (everything not in react-loadable manifests): 650 KB
 * - Lazy chunks (dynamic import, route-level): 450 KB
 *
 * Lazy chunks (dynamic import, route-level) are budgeted separately so they
 * do not inflate the eager budget that guards public-route performance.
 */
import { brotliCompressSync } from "node:zlib";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const EAGER_LIMIT = 650 * 1024;
const LAZY_LIMIT = 450 * 1024;
const CHUNKS_DIR = join(process.cwd(), ".next/static/chunks");
const SERVER_DIR = join(process.cwd(), ".next/server");

function findManifests(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      findManifests(path, acc);
    } else if (entry === "react-loadable-manifest.json") {
      acc.push(path);
    }
  }
  return acc;
}

function collectLazyChunkNames() {
  const lazy = new Set();
  if (!statSync(SERVER_DIR, { throwIfNoEntry: false })?.isDirectory()) {
    console.error("client-chunk-budget: run npm run build first");
    process.exit(1);
  }

  for (const manifestPath of findManifests(SERVER_DIR)) {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    for (const entry of Object.values(manifest)) {
      for (const file of entry.files ?? []) {
        lazy.add(basename(file));
      }
    }
  }
  return lazy;
}

function brotliSize(filePath) {
  return brotliCompressSync(readFileSync(filePath)).length;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function main() {
  const lazyNames = collectLazyChunkNames();
  let eagerTotal = 0;
  let lazyTotal = 0;
  const largestLazy = [];

  for (const file of readdirSync(CHUNKS_DIR)) {
    if (!file.endsWith(".js")) continue;
    const path = join(CHUNKS_DIR, file);
    const size = brotliSize(path);
    if (lazyNames.has(file)) {
      lazyTotal += size;
      largestLazy.push({ file, size });
    } else {
      eagerTotal += size;
    }
  }

  largestLazy.sort((a, b) => b.size - a.size);

  console.log(
    `client-chunk-budget: eager ${formatKb(eagerTotal)} / ${formatKb(EAGER_LIMIT)}`,
  );
  console.log(
    `client-chunk-budget: lazy ${formatKb(lazyTotal)} / ${formatKb(LAZY_LIMIT)} (${lazyNames.size} chunks)`,
  );
  if (largestLazy[0]) {
    console.log(
      `client-chunk-budget: largest lazy chunk ${largestLazy[0].file} (${formatKb(largestLazy[0].size)})`,
    );
  }

  const failures = [];
  if (eagerTotal > EAGER_LIMIT) {
    failures.push(
      `eager chunks exceeded by ${formatKb(eagerTotal - EAGER_LIMIT)}`,
    );
  }
  if (lazyTotal > LAZY_LIMIT) {
    failures.push(
      `lazy chunks exceeded by ${formatKb(lazyTotal - LAZY_LIMIT)}`,
    );
  }

  if (failures.length > 0) {
    console.error(`client-chunk-budget: ${failures.join("; ")}`);
    process.exit(1);
  }

  console.log("client-chunk-budget: ok");
}

main();
