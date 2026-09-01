#!/usr/bin/env node
/**
 * Prints GitHub OAuth + Supabase auth setup checklist for ForgeKit.
 * Usage: node scripts/setup-github-oauth.mjs
 */
import { readFileSync, existsSync } from "fs";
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

const supabaseUrl = readEnv("NEXT_PUBLIC_SUPABASE_URL") || "https://YOUR_PROJECT.supabase.co";
const projectRef = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1] ?? "YOUR_PROJECT";
const appUrl = readEnv("NEXT_PUBLIC_APP_URL") || "https://useforgekit.dev";
const callbackUrl = `https://${projectRef}.supabase.co/auth/v1/callback`;

console.log(`
# Auth setup for ForgeKit (email magic link + GitHub OAuth)

## 1. GitHub OAuth App
https://github.com/settings/applications/new

  Application name:     ForgeKit
  Homepage URL:         ${appUrl}
  Authorization callback URL:
                        ${callbackUrl}

Copy Client ID and generate Client Secret.

## 2. Supabase - enable GitHub provider
https://supabase.com/dashboard/project/${projectRef}/auth/providers

  Enable GitHub → paste Client ID + Client Secret

## 3. Supabase - enable Email provider + SMTP
https://supabase.com/dashboard/project/${projectRef}/auth/providers

  Enable Email provider (magic link, no password required for v1)

  Configure custom SMTP (recommended: Resend):
    Host: smtp.resend.com
    Port: 465 (SSL) or 587 (TLS)
    Username: resend
    Password: <RESEND_API_KEY>
    Sender: ForgeKit <noreply@useforgekit.dev>

  Magic link email template:
    Subject: Sign in to ForgeKit
    Confirm link uses {{ .ConfirmationURL }}

## 4. Supabase - URL configuration
https://supabase.com/dashboard/project/${projectRef}/auth/url-configuration

  Site URL:
    ${appUrl}

  Redirect URLs (add each):
    ${appUrl}/auth/callback
    ${appUrl}/auth/callback?next=/dashboard
    http://localhost:3000/auth/callback
    http://localhost:3000/auth/callback?next=/dashboard

## 5. Vercel env vars (then redeploy)
npm run pseo:setup-vercel-env
npx vercel --prod

Required:
  NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
  NEXT_PUBLIC_SUPABASE_ANON_KEY (or PUBLISHABLE_KEY alias)
  SUPABASE_SERVICE_ROLE_KEY
  NEXT_PUBLIC_APP_URL=${appUrl}
  UPSTASH_REDIS_REST_URL (rate limits for magic-link API)
  UPSTASH_REDIS_REST_TOKEN

## 6. Verify
npm run auth:test
npx tsx --test src/lib/trust/signup-trust.test.ts
# Manual: ${appUrl}/signup → email magic link → /dashboard?welcome=1
# Manual: ${appUrl}/login → Continue with GitHub → /dashboard
`);
