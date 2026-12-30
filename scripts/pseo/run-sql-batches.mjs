#!/usr/bin/env node
/**
 * Execute .seed-batches/*.sql (emitted by `npm run pseo:seed -- --emit-sql-dir`)
 * against DATABASE_URL (Studio Postgres via the 127.0.0.1:15432 tunnel).
 * Usage: node scripts/pseo/run-sql-batches.mjs [start-index]
 */
import { readFileSync, readdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { loadEnvLocal, getSql } from "../pg.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BATCH_DIR = join(__dirname, ".seed-batches");

loadEnvLocal();

async function main() {
  if (!existsSync(BATCH_DIR)) {
    console.error(`Batch directory not found: ${BATCH_DIR}`);
    process.exit(1);
  }
  const start = Number(process.argv[2] ?? 1);
  const files = readdirSync(BATCH_DIR)
    .filter((f) => f.startsWith("batch-") && f.endsWith(".sql"))
    .sort();

  const sql = getSql();
  try {
    for (let i = 0; i < files.length; i++) {
      const num = i + 1;
      if (num < start) continue;
      const file = files[i];
      const batch = readFileSync(join(BATCH_DIR, file), "utf8");
      process.stdout.write(`[${num}/${files.length}] ${file} ... `);
      await sql.unsafe(batch);
      console.log("ok");
    }
    console.log("Done.");
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
