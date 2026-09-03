import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ENV_PATH = path.join(ROOT, '.env.local');
const STATE_DIR = path.join(ROOT, '.bluesky');
const STATE_PATH = path.join(STATE_DIR, 'loop-state.json');

export function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) throw new Error('Missing .env.local');
  for (const line of fs.readFileSync(ENV_PATH, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) process.env[m[1]] = m[2];
  }
  const { BLUESKY_HANDLE, BLUESKY_APP_PASSWORD, BLUESKY_DID } = process.env;
  if (!BLUESKY_HANDLE || !BLUESKY_APP_PASSWORD || !BLUESKY_DID) {
    throw new Error('Missing BLUESKY_* vars in .env.local');
  }
  return { handle: BLUESKY_HANDLE, appPassword: BLUESKY_APP_PASSWORD, did: BLUESKY_DID };
}

export async function createSession({ handle, appPassword }) {
  const res = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: handle, password: appPassword }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Session failed: ${JSON.stringify(data)}`);
  return data;
}

export function assertNoEmDash(text) {
  if (/[\u2014\u2013]/.test(text)) {
    throw new Error('Post contains em dash or en dash. Rewrite without them.');
  }
}

export function loadState() {
  if (!fs.existsSync(STATE_PATH)) {
    return { seenNotificationUris: [], lastPostAt: null, postsPublished: 0 };
  }
  return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
}

export function saveState(state) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
}

export { STATE_PATH };
