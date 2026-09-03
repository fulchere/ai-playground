#!/usr/bin/env node
import { assertNoEmDash, createSession, loadEnv, loadState, saveState } from './lib.mjs';

const text = process.argv.slice(2).join(' ').trim();
if (!text) {
  console.error('Usage: node scripts/bluesky/post.mjs "<post text>"');
  process.exit(1);
}

assertNoEmDash(text);

const env = loadEnv();
const session = await createSession(env);

const res = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${session.accessJwt}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    repo: env.did,
    collection: 'app.bsky.feed.post',
    record: {
      $type: 'app.bsky.feed.post',
      text,
      createdAt: new Date().toISOString(),
      langs: ['en'],
    },
  }),
});

const data = await res.json();
if (!res.ok) {
  console.error(JSON.stringify(data, null, 2));
  process.exit(1);
}

const state = loadState();
state.lastPostAt = new Date().toISOString();
state.postsPublished = (state.postsPublished ?? 0) + 1;
saveState(state);

console.log(JSON.stringify({ ok: true, uri: data.uri, graphemes: [...text].length }, null, 2));
