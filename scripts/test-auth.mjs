#!/usr/bin/env node
/**
 * Auth configuration smoke test.
 * Usage: npm run auth:test
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");

function loadEnvLocal() {
  if (!existsSync(ENV_LOCAL)) return;
  for (const line of readFileSync(ENV_LOCAL, "utf8").split("\n")) {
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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

const checks = [];

function record(name, ok, detail) {
  checks.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` - ${detail}` : ""}`);
}

record("NEXT_PUBLIC_SUPABASE_URL", Boolean(url), url ?? "missing");
record("NEXT_PUBLIC_SUPABASE_ANON_KEY", Boolean(anonKey), anonKey ? "set" : "missing");
record("SUPABASE_SERVICE_ROLE_KEY", Boolean(serviceKey), serviceKey ? "set" : "missing");
record("NEXT_PUBLIC_APP_URL", Boolean(appUrl), appUrl);

if (url && anonKey) {
  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    });
    record("Supabase auth reachable", res.ok, `HTTP ${res.status}`);
    if (res.ok) {
      const settings = await res.json();
      const githubEnabled = settings?.external?.github === true;
      const emailEnabled = settings?.external?.email === true;
      record(
        "GitHub provider enabled",
        githubEnabled,
        githubEnabled ? "enabled in Supabase" : "enable in Supabase Dashboard → Auth → Providers",
      );
      record(
        "Email provider enabled",
        emailEnabled,
        emailEnabled
          ? "enabled in Supabase"
          : "enable Email provider + SMTP (see node scripts/setup-github-oauth.mjs)",
      );
    }
  } catch (err) {
    record("Supabase auth reachable", false, err instanceof Error ? err.message : "fetch failed");
  }
}

try {
  const statusRes = await fetch(`${appUrl}/api/auth/status`);
  if (statusRes.ok) {
    const status = await statusRes.json();
    record("Production /api/auth/status", status.configured === true, JSON.stringify(status));
  } else {
    record("Production /api/auth/status", false, `HTTP ${statusRes.status} (is dev server running?)`);
  }
} catch {
  record("Production /api/auth/status", false, "skipped (app not reachable)");
}

try {
  const magicRes = await fetch(`${appUrl}/api/auth/magic-link`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-an-email", intent: "login" }),
  });
  record(
    "POST /api/auth/magic-link route",
    magicRes.status === 400 || magicRes.status === 503,
    `HTTP ${magicRes.status}`,
  );
} catch {
  record("POST /api/auth/magic-link route", false, "skipped (app not reachable)");
}

console.log("\nManual E2E checklist:");
console.log(`  1. ${appUrl}/signup → Continue with email → magic link → /dashboard?welcome=1`);
console.log(`  2. ${appUrl}/login → Continue with GitHub → /dashboard`);
console.log("  3. Welcome panel: copy cURL + API key");
console.log("  4. POST /api/v1/qr with copied key");
console.log("  5. While logged in: /login and /signup redirect to /dashboard");
console.log("  6. POST /auth/signout → /dashboard redirects to /login");
console.log("\nSetup guide: node scripts/setup-github-oauth.mjs");
console.log("Trust unit tests: npx tsx --test src/lib/trust/signup-trust.test.ts");

const failed = checks.filter((c) => !c.ok).length;
process.exit(failed > 0 ? 1 : 0);
