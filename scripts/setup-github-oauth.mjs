#!/usr/bin/env node
/**
 * Prints GitHub OAuth App setup checklist for ForgeKit (direct OAuth,
 * no Supabase Auth). Usage: node scripts/setup-github-oauth.mjs
 *
 * 1. Create the OAuth App at https://github.com/settings/applications/new
 *    Homepage URL:               https://useforgekit.dev
 *    Authorization callback URL: https://useforgekit.dev/api/auth/github/callback
 *    (add http://localhost:3000/api/auth/github/callback for local dev)
 * 2. Copy the Client ID and generate a Client Secret.
 * 3. Set GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET in the Studio
 *    srv/ai-playground/shared/.env (and .env.local for laptop dev), then
 *    redeploy: push to main, or dispatch .github/workflows/deploy.yml.
 * 4. Verify: npm run auth:test (scripted checks) and a manual
 *    https://useforgekit.dev/login -> Continue with GitHub sign-in.
 */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");

function readEnv(key) {
  if (!existsSync(ENV_LOCAL)) return "";
  for (const line of readFileSync(ENV_LOCAL, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    if (trimmed.slice(0, eq).trim() === key) {
      return trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

const appUrl = readEnv("NEXT_PUBLIC_APP_URL") || "https://useforgekit.dev";

console.log(`
# Auth setup for ForgeKit (email magic link + GitHub OAuth, direct)

## 1. GitHub OAuth App
https://github.com/settings/applications/new

  Application name:          ForgeKit
  Homepage URL:              ${appUrl}
  Authorization callback URL:
    ${appUrl}/api/auth/github/callback
    http://localhost:3000/api/auth/github/callback

Copy Client ID and generate Client Secret.

## 2. Studio shared env (production) + .env.local (laptop)
  GITHUB_CLIENT_ID=<client id>
  GITHUB_CLIENT_SECRET=<client secret>
  SESSION_SECRET=$(openssl rand -hex 32)
  DATABASE_URL=postgres://fulcherollie@127.0.0.1:5432/ai_playground   # Studio
  DATABASE_URL=postgres://fulcherollie@127.0.0.1:15432/ai_playground  # laptop tunnel

Then redeploy (push to main or workflow_dispatch on Deploy to Studio).

## 3. Email magic links
Sent via Resend (RESEND_API_KEY / EMAIL_FROM in the same env files).
No SMTP setup needed; links point at /auth/callback?token=...

## 4. Verify
  npm run auth:test
  Manual: ${appUrl}/signup -> email magic link -> /dashboard?welcome=1
  Manual: ${appUrl}/login -> Continue with GitHub -> /dashboard
`);
