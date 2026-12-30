#!/usr/bin/env node
/**
 * Create (or rotate) the shared docs-playground API key in Postgres.
 * Writes FORGEKIT_DEMO_API_KEY to .env.local if missing.
 *
 * Usage: node scripts/provision-demo-key.mjs [--force]
 */
import { createHash, randomBytes } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";
import { loadEnvLocal, getSql } from "./pg.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");
const DEMO_KEY_NAME = "Docs Playground Demo";
const SECRET_PREFIX = "fk_live_";

loadEnvLocal();

function parseEnvFile(path) {
  const vars = {};
  if (!existsSync(path)) return vars;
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
    vars[key] = val;
  }
  return vars;
}

function hashApiKey(key) {
  return createHash("sha256").update(key).digest("hex");
}

function generateApiKey() {
  const secret = randomBytes(24).toString("base64url");
  const key = `${SECRET_PREFIX}${secret}`;
  return { key, prefix: key.slice(0, 12), hash: hashApiKey(key) };
}

const force = process.argv.includes("--force");
const local = parseEnvFile(ENV_LOCAL);

if (local.FORGEKIT_DEMO_API_KEY && !force) {
  console.log("FORGEKIT_DEMO_API_KEY already set in .env.local (use --force to rotate)");
  process.exit(0);
}

const sql = getSql();
try {
  const owners = await sql`
    select id, email from profiles order by created_at asc limit 1
  `;
  const owner = owners[0];
  if (!owner) {
    console.error("No profile found to attach demo key");
    process.exit(1);
  }

  await sql`
    update api_keys set revoked_at = now()
    where name = ${DEMO_KEY_NAME} and revoked_at is null
  `;

  const { key, prefix, hash } = generateApiKey();

  await sql`
    insert into api_keys (user_id, name, key_prefix, key_hash, key_type)
    values (${owner.id}, ${DEMO_KEY_NAME}, ${prefix}, ${hash}, 'secret')
  `;

  let envContent = existsSync(ENV_LOCAL) ? readFileSync(ENV_LOCAL, "utf8") : "";
  if (/^FORGEKIT_DEMO_API_KEY=/m.test(envContent)) {
    envContent = envContent.replace(
      /^FORGEKIT_DEMO_API_KEY=.*$/m,
      `FORGEKIT_DEMO_API_KEY=${key}`,
    );
  } else {
    envContent =
      envContent.trimEnd() +
      (envContent.endsWith("\n") ? "" : "\n") +
      `\n# Shared key for /docs playground anonymous demo\nFORGEKIT_DEMO_API_KEY=${key}\n`;
  }
  writeFileSync(ENV_LOCAL, envContent);

  console.log(`Demo key created for ${owner.email}`);
  console.log(`FORGEKIT_DEMO_API_KEY written to .env.local`);
  console.log("Sync to the Studio: copy the key into srv/ai-playground/shared/.env (mode 600) and redeploy.");
} finally {
  await sql.end();
}
