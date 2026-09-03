#!/usr/bin/env node
/**
 * ScreenshotOne adapter unit tests (mocked fetch — no live API).
 */

import assert from "node:assert/strict";
import { runScreenshotoneOnce, runOnce } from "./bench.mjs";

const originalFetch = globalThis.fetch;
const originalKey = process.env.SCREENSHOTONE_ACCESS_KEY;

async function withMockFetch(mock, fn) {
  globalThis.fetch = mock;
  try {
    return await fn();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

// Missing key
delete process.env.SCREENSHOTONE_ACCESS_KEY;
{
  const result = await runScreenshotoneOnce("https://example.com");
  assert.equal(result.ok, false);
  assert.match(result.error, /SCREENSHOTONE_ACCESS_KEY/);
}

process.env.SCREENSHOTONE_ACCESS_KEY = "test-key";

await withMockFetch(async (url, init) => {
  assert.equal(url, "https://api.screenshotone.com/take");
  assert.equal(init.method, "POST");
  assert.equal(init.headers["X-Access-Key"], "test-key");
  const body = JSON.parse(init.body);
  assert.equal(body.url, "https://example.com");
  assert.equal(body.viewport_width, 1280);
  assert.equal(body.viewport_height, 720);
  assert.equal(body.format, "png");
  return {
    ok: true,
    status: 200,
    arrayBuffer: async () => new ArrayBuffer(8),
  };
}, async () => {
  const result = await runScreenshotoneOnce("https://example.com");
  assert.equal(result.ok, true);
  assert.ok(typeof result.totalMs === "number");
  assert.equal(result.createMs, result.totalMs);
});

await withMockFetch(async () => ({
  ok: false,
  status: 401,
  arrayBuffer: async () => new ArrayBuffer(0),
}), async () => {
  const result = await runScreenshotoneOnce("https://example.com");
  assert.equal(result.ok, false);
  assert.match(result.error, /401/);
});

await withMockFetch(async () => ({
  ok: true,
  status: 200,
  arrayBuffer: async () => new ArrayBuffer(4),
}), async () => {
  const result = await runOnce("https://example.com", { provider: "screenshotone" });
  assert.equal(result.ok, true);
});

{
  const result = await runOnce("https://example.com", { provider: "unknown" });
  assert.equal(result.ok, false);
  assert.match(result.error, /Unknown provider/);
}

// Restore env
if (originalKey === undefined) delete process.env.SCREENSHOTONE_ACCESS_KEY;
else process.env.SCREENSHOTONE_ACCESS_KEY = originalKey;

console.log("screenshotone-adapter: OK");
