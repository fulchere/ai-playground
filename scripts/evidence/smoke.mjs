#!/usr/bin/env node
/**
 * Live Evidence Pack smoke: JWKS → create → poll → assert pack_root + verify_url.
 *
 * Env:
 *   FK_API_KEY or FORGEKIT_API_KEY — required for create/poll
 *   EVIDENCE_SMOKE_BASE_URL — default https://useforgekit.dev
 *
 * Exits 0 with skip message if API key missing (CI-safe).
 * Never sets EVIDENCE_TSA_MOCK — intended for real TSA against prod/staging.
 */
const base = (
  process.env.EVIDENCE_SMOKE_BASE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://useforgekit.dev"
).replace(/\/$/, "");

const apiKey =
  process.env.FK_API_KEY?.trim() || process.env.FORGEKIT_API_KEY?.trim();

function fail(msg) {
  console.error(`[evidence:smoke] FAIL: ${msg}`);
  process.exit(1);
}

async function main() {
  console.log(`[evidence:smoke] base=${base}`);

  const jwksRes = await fetch(`${base}/.well-known/forgekit-evidence-keys.json`);
  if (!jwksRes.ok) fail(`JWKS HTTP ${jwksRes.status}`);
  const jwks = await jwksRes.json();
  const kid = jwks?.keys?.[0]?.kid;
  if (!kid) fail("JWKS missing keys[0].kid");
  console.log(`[evidence:smoke] JWKS ok kid=${kid}`);

  if (!apiKey) {
    console.log(
      "[evidence:smoke] SKIP create/poll — set FK_API_KEY or FORGEKIT_API_KEY",
    );
    process.exit(0);
  }

  const createRes = await fetch(`${base}/api/v1/evidence-packs`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url: "https://example.com",
      retention_days: 30,
    }),
  });
  const createBody = await createRes.json().catch(() => ({}));
  if (createRes.status !== 202 || !createBody.id) {
    fail(
      `create expected 202+id, got ${createRes.status} ${JSON.stringify(createBody)}`,
    );
  }
  const packId = createBody.id;
  console.log(`[evidence:smoke] created ${packId}`);

  const deadline = Date.now() + 90_000;
  let pack = null;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2000));
    const pollRes = await fetch(`${base}/api/v1/evidence-packs/${packId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    pack = await pollRes.json();
    if (pack.status === "completed") break;
    if (pack.status === "failed") {
      fail(`pack failed: ${pack.error ?? JSON.stringify(pack)}`);
    }
    process.stdout.write(".");
  }
  console.log("");

  if (!pack || pack.status !== "completed") {
    fail("pack did not complete within 90s");
  }
  if (!pack.pack_root_sha256 || pack.pack_root_sha256.length !== 64) {
    fail("missing pack_root_sha256");
  }
  if (!pack.verify_url?.includes(`/verify/${packId}`)) {
    fail(`bad verify_url: ${pack.verify_url}`);
  }

  const verifyRes = await fetch(pack.verify_url);
  if (!verifyRes.ok) fail(`verify page HTTP ${verifyRes.status}`);
  const html = await verifyRes.text();
  if (!html.includes("PASS") && !html.includes("signature verifies")) {
    fail("verify page missing PASS signal");
  }

  console.log(`[evidence:smoke] OK pack=${packId} root=${pack.pack_root_sha256.slice(0, 16)}…`);
  console.log(`[evidence:smoke] verify=${pack.verify_url}`);
}

main().catch((err) => {
  fail(err instanceof Error ? err.message : String(err));
});
