#!/usr/bin/env node
/**
 * Poll Bluesky notifications for new mentions/replies.
 * Exit 0 + JSON stdout when new feedback found (for loop wake).
 * Exit 1 when nothing new.
 */
import { createSession, loadEnv, loadState, saveState } from './lib.mjs';

const emit = process.argv.includes('--emit');
const env = loadEnv();
const session = await createSession(env);
const state = loadState();
const seen = new Set(state.seenNotificationUris ?? []);

const res = await fetch('https://bsky.social/xrpc/app.bsky.notification.listNotifications?limit=50', {
  headers: { Authorization: `Bearer ${session.accessJwt}` },
});
const data = await res.json();
if (!res.ok) {
  console.error(JSON.stringify(data, null, 2));
  process.exit(2);
}

const feedback = (data.notifications ?? []).filter((n) => {
  if (!['mention', 'reply'].includes(n.reason)) return false;
  if (n.author?.did === env.did) return false;
  if (seen.has(n.uri)) return false;
  return true;
});

if (feedback.length === 0) {
  if (emit) {
    process.stderr.write(`[bluesky] no new mentions/replies (${new Date().toISOString()})\n`);
  } else {
    console.log(JSON.stringify({ ok: true, newFeedback: false, checkedAt: new Date().toISOString() }));
  }
  process.exit(1);
}

for (const n of feedback) seen.add(n.uri);
state.seenNotificationUris = [...seen].slice(-200);
state.firstFeedbackAt = state.firstFeedbackAt ?? new Date().toISOString();
saveState(state);

const payload = {
  ok: true,
  newFeedback: true,
  count: feedback.length,
  items: feedback.map((n) => ({
    reason: n.reason,
    uri: n.uri,
    author: n.author?.handle,
    text: n.record?.text?.slice(0, 280) ?? null,
    indexedAt: n.indexedAt,
  })),
};

console.log(JSON.stringify(payload, null, 2));
process.exit(0);
