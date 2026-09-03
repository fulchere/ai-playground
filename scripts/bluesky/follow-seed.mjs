#!/usr/bin/env node
/**
 * Follow a curated seed list of relevant Bluesky accounts.
 * Usage: node scripts/bluesky/follow-seed.mjs [--dry-run]
 */
import crypto from 'node:crypto';
import { createSession, loadEnv, loadState, saveState } from './lib.mjs';

const DRY_RUN = process.argv.includes('--dry-run');

const BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';

function tid() {
  const now = BigInt(Date.now()) * 1000n;
  const rand = BigInt(crypto.randomInt(0, 1024));
  let n = (now << 10n) | rand;
  let s = '';
  for (let i = 0; i < 13; i++) {
    s = BASE32[Number(n & 31n)] + s;
    n >>= 5n;
  }
  return s;
}

// Verified domains or high-signal indie/dev accounts. No mass-follow.
const SEED_HANDLES = [
  // AT Protocol / Bluesky
  'atproto.com',
  'bsky.app',
  // AI, agents, indie builders
  'simonwillison.net',
  'swyx.io',
  't3.gg',
  'levels.io',
  'marclou.bsky.social',
  // Dev platform orgs (ForgeKit stack neighbors)
  'anthropic.com',
  'vercel.com',
  'github.com',
  'cloudflare.social',
  'nodejs.org',
  'typescriptlang.org',
  'nextjs.org',
  'bun.sh',
  'fly.io',
  'supabase.com',
];

function followRkey() {
  return tid();
}

async function resolveDid(handle) {
  const res = await fetch(
    `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(handle)}`,
  );
  if (!res.ok) return null;
  const p = await res.json();
  return { handle: p.handle, did: p.did, displayName: p.displayName };
}

async function getExistingFollows(session, did) {
  const res = await fetch(
    `https://bsky.social/xrpc/app.bsky.graph.getFollows?actor=${encodeURIComponent(did)}&limit=100`,
    { headers: { Authorization: `Bearer ${session.accessJwt}` } },
  );
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return new Set((data.follows ?? []).map((f) => f.did));
}

async function follow(session, repoDid, subjectDid) {
  const res = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.accessJwt}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      repo: repoDid,
      collection: 'app.bsky.graph.follow',
      rkey: followRkey(),
      record: {
        $type: 'app.bsky.graph.follow',
        subject: subjectDid,
        createdAt: new Date().toISOString(),
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
}

const env = loadEnv();
const session = await createSession(env);
const alreadyFollowing = await getExistingFollows(session, env.did);

const results = [];
for (const handle of SEED_HANDLES) {
  const profile = await resolveDid(handle);
  if (!profile) {
    results.push({ handle, status: 'not_found' });
    continue;
  }
  if (alreadyFollowing.has(profile.did)) {
    results.push({ handle: profile.handle, status: 'already_following' });
    continue;
  }
  if (profile.did === env.did) {
    results.push({ handle: profile.handle, status: 'skipped_self' });
    continue;
  }

  if (DRY_RUN) {
    results.push({ handle: profile.handle, status: 'would_follow', did: profile.did });
    continue;
  }

  try {
    await follow(session, env.did, profile.did);
    results.push({ handle: profile.handle, status: 'followed', displayName: profile.displayName });
    await new Promise((r) => setTimeout(r, 400));
  } catch (err) {
    results.push({ handle: profile.handle, status: 'error', error: String(err.message ?? err) });
  }
}

const state = loadState();
state.seedFollowsCompletedAt = new Date().toISOString();
state.seedFollowHandles = SEED_HANDLES;
saveState(state);

console.log(JSON.stringify({ ok: true, dryRun: DRY_RUN, results }, null, 2));
