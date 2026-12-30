#!/usr/bin/env node
/**
 * Apply db/migrations/*.sql (lexicographic order) to DATABASE_URL.
 * Intended for laptop dev via the Studio Postgres tunnel
 * (DATABASE_URL=postgres://fulcherollie@127.0.0.1:15432/ai_playground)
 * and for one-off Studio restores. Production deploys do NOT run this:
 * the Studio database is migrated explicitly (see docs/MIGRATION-STUDIO.md).
 *
 * Each file runs in its own transaction-free pass (ALTER TYPE ADD VALUE
 * cannot run inside a transaction block).
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = join(ROOT, "db", "migrations");

const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.error("DATABASE_URL is required (use the Studio pg tunnel on 127.0.0.1:15432)");
  process.exit(1);
}

const sql = postgres(url, { max: 1 });
const files = readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort();
try {
  for (const file of files) {
    process.stdout.write(`applying ${file} ... `);
    await sql.unsafe(readFileSync(join(DIR, file), "utf8"));
    console.log("ok");
  }
  console.log(`applied ${files.length} migrations`);
} finally {
  await sql.end();
}
