#!/usr/bin/env node
/**
 * Create (or rotate) the shared docs-playground API key in Supabase.
 * Writes FORGEKIT_DEMO_API_KEY to .env.local if missing.
 *
 * Usage: node scripts/provision-demo-key.mjs [--force]
 */
import { createHash, randomBytes } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");
const DEMO_KEY_NAME = "Docs Playground Demo";
const SECRET_PREFIX = "fk_live_";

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

const url = local.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = local.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: owner, error: ownerErr } = await supabase
  .from("profiles")
  .select("id, email")
  .order("created_at", { ascending: true })
  .limit(1)
  .single();

if (ownerErr || !owner) {
  console.error("No profile found to attach demo key:", ownerErr?.message);
  process.exit(1);
}

await supabase
  .from("api_keys")
  .update({ revoked_at: new Date().toISOString() })
  .eq("name", DEMO_KEY_NAME)
  .is("revoked_at", null);

const { key, prefix, hash } = generateApiKey();

const { error: insertErr } = await supabase.from("api_keys").insert({
  user_id: owner.id,
  name: DEMO_KEY_NAME,
  key_prefix: prefix,
  key_hash: hash,
  key_type: "secret",
});

if (insertErr) {
  console.error("Failed to insert demo key:", insertErr.message);
  process.exit(1);
}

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
console.log("Sync to Vercel: node scripts/setup-vercel-env.mjs (or redeploy after)");
