import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AEP_BANNED_PHRASES,
  AEP_DISCLAIMER,
  assertAepCopySafe,
} from "./constants";
import { appendCustody } from "./custody";
import { canonicalize, sha256Hex } from "./hash";
import { signPackRoot, verifyPackRootSignature } from "./keys";
import { buildTimeStampReq, extractGenTime } from "./tsa";
import { buildEvidenceZip } from "./zip";

describe("evidence hash + JCS", () => {
  it("sha256Hex is stable and discriminating", () => {
    assert.equal(sha256Hex("forgekit"), sha256Hex("forgekit"));
    assert.notEqual(sha256Hex("a"), sha256Hex("b"));
    assert.equal(sha256Hex("forgekit").length, 64);
  });

  it("canonicalize sorts object keys", () => {
    const a = canonicalize({ b: 1, a: 2 });
    const b = canonicalize({ a: 2, b: 1 });
    assert.equal(a, b);
    assert.equal(a, '{"a":2,"b":1}');
  });

  it("pack root changes if artifact hash changes", () => {
    const core1 = { artifacts: [{ name: "a", sha256: "11" }] };
    const core2 = { artifacts: [{ name: "a", sha256: "22" }] };
    assert.notEqual(
      sha256Hex(canonicalize(core1)),
      sha256Hex(canonicalize(core2)),
    );
  });
});

describe("evidence keys", () => {
  it("signs and verifies pack root", () => {
    const root = sha256Hex("test-root");
    const { signatureBase64 } = signPackRoot(root);
    assert.equal(verifyPackRootSignature(root, signatureBase64), true);
    assert.equal(
      verifyPackRootSignature(sha256Hex("other"), signatureBase64),
      false,
    );
  });
});

describe("custody chain", () => {
  it("hash-links entries", () => {
    const c1 = appendCustody([], { actor: "system", action: "created" });
    const c2 = appendCustody(c1, { actor: "system", action: "hashed" });
    assert.equal(c2.length, 2);
    assert.equal(c2[1]!.prev_hash, c1[0]!.entry_hash);
    assert.notEqual(c2[0]!.entry_hash, c2[1]!.entry_hash);
  });
});

describe("TSA request", () => {
  it("builds DER TimeStampReq for 32-byte imprint", () => {
    const imprint = Buffer.alloc(32, 7);
    const req = buildTimeStampReq(imprint, true);
    assert.equal(req[0], 0x30);
    assert.ok(req.length > 40);
  });

  it("extractGenTime returns null on garbage", () => {
    assert.equal(extractGenTime(Buffer.from("not-der")), null);
  });
});

describe("zip", () => {
  it("builds a non-empty archive", () => {
    const zip = buildEvidenceZip([
      { name: "manifest.json", data: '{"ok":true}\n' },
      { name: "note.txt", data: Buffer.from("hi") },
    ]);
    assert.ok(zip.length > 50);
    assert.equal(zip[0], 0x50);
    assert.equal(zip[1], 0x4b);
  });
});

describe("copy safety", () => {
  it("disclaimer is allowed", () => {
    assert.doesNotThrow(() => assertAepCopySafe(AEP_DISCLAIMER));
  });

  it("bans court-admissible style phrases", () => {
    for (const phrase of AEP_BANNED_PHRASES.slice(0, 3)) {
      assert.throws(() => assertAepCopySafe(`This is ${phrase} evidence`));
    }
  });
});

describe("certificate PDF", () => {
  it("embeds QR and builds non-empty PDF", async () => {
    const { buildCertificatePdf } = await import("./certificate");
    const { signPackRoot } = await import("./keys");
    const root = sha256Hex("cert-test-root");
    const { signatureBase64, keyId } = signPackRoot(root);
    const manifest = {
      pack_id: "aep_test",
      schema_version: "1.0",
      pack_root_sha256: root,
      created_at: new Date().toISOString(),
      tool: { name: "forgekit-aep", version: "1.0.0", git_sha: null },
      request: {
        url: "https://example.com",
        final_url: "https://example.com",
        redirect_chain: [],
        viewport: { width: 1440, height: 900 },
        user_agent: "test",
        proxy_region: null,
      },
      environment: {
        chromium_version: null,
        ntp: { ok: true, offset_ms: 0 },
        egress_ip: null,
      },
      artifacts: [
        {
          name: "screenshot.png",
          role: "screenshot" as const,
          sha256: sha256Hex("png"),
          bytes: 3,
          media_type: "image/png",
        },
      ],
      metadata: {
        case_id: null,
        pack_type: "standard" as const,
        map: null,
      },
      signing: {
        alg: "Ed25519" as const,
        key_id: keyId,
        signature: signatureBase64,
      },
      timestamps: {
        capture_started_at: new Date().toISOString(),
        capture_completed_at: new Date().toISOString(),
        rfc3161: {
          tsa: "digicert",
          tsa_url: "http://timestamp.digicert.com",
          token_file: "manifest.tsr",
          gen_time: null,
        },
        opentimestamps: { file: "manifest.ots", status: "pending" as const },
      },
      custody: [],
      disclaimer: AEP_DISCLAIMER,
    };
    const pdf = await buildCertificatePdf({
      manifest,
      verifyUrl: "https://useforgekit.dev/verify/aep_test",
    });
    assert.ok(pdf.length > 500);
    assert.equal(pdf[0], 0x25); // %PDF
  });
});

describe("list + expiry memory", () => {
  it("lists packs for a user and purges expired binaries", async () => {
    const store = await import("./store");
    const { purgeExpiredEvidencePacks } = await import("./expiry");
    const now = new Date();
    const past = new Date(now.getTime() - 60_000).toISOString();
    const id = `aep_mem_${Date.now()}`;
    const userId = "00000000-0000-4000-8000-000000000001";

    await store.upsertEvidencePack({
      id,
      userId,
      status: "completed",
      packType: "standard",
      url: "https://example.com",
      finalUrl: "https://example.com",
      retentionDays: 7,
      retainedUntil: past,
      creditsCharged: 10,
      packRootSha256: sha256Hex("root"),
      manifest: {
        pack_id: id,
        schema_version: "1.0",
        pack_root_sha256: sha256Hex("root"),
        created_at: past,
        tool: { name: "forgekit-aep", version: "1.0.0", git_sha: null },
        request: {
          url: "https://example.com",
          final_url: "https://example.com",
          redirect_chain: [],
          viewport: { width: 1, height: 1 },
          user_agent: "t",
          proxy_region: null,
        },
        environment: {
          chromium_version: null,
          ntp: { ok: true, offset_ms: 0 },
          egress_ip: null,
        },
        artifacts: [
          {
            name: "screenshot.png",
            role: "screenshot",
            sha256: sha256Hex("x"),
            bytes: 1,
            media_type: "image/png",
          },
        ],
        metadata: { case_id: null, pack_type: "standard", map: null },
        signing: {
          alg: "Ed25519",
          key_id: "fk",
          signature: "x",
        },
        timestamps: {
          capture_started_at: past,
          capture_completed_at: past,
          rfc3161: {
            tsa: "digicert",
            tsa_url: "http://timestamp.digicert.com",
            token_file: "manifest.tsr",
            gen_time: null,
          },
          opentimestamps: { file: "manifest.ots", status: "skipped" },
        },
        custody: [],
        disclaimer: AEP_DISCLAIMER,
      },
      metadata: {},
      error: null,
      webhookUrl: null,
      r2Prefix: `evidence/${userId}/${id}`,
      binariesPurgedAt: null,
      createdAt: past,
      updatedAt: past,
      completedAt: past,
    });

    store.memorySetFile(`evidence/${userId}/${id}/archive.zip`, Buffer.from("zip"));
    store.memorySetFile(
      `evidence/${userId}/${id}/manifest.tsr`,
      Buffer.from("tsr"),
    );

    const listed = await store.listEvidencePacksForUser(userId, { limit: 10 });
    assert.ok(listed.some((p) => p.id === id));

    const result = await purgeExpiredEvidencePacks({ limit: 20 });
    assert.ok(result.purged >= 1);

    const after = await store.getEvidencePack(id);
    assert.ok(after?.binariesPurgedAt);
    assert.equal(store.memoryGetFile(`evidence/${userId}/${id}/archive.zip`), undefined);
  });
});

describe("wacz spike flag", () => {
  it("blocks when flag off", async () => {
    const prev = process.env.EVIDENCE_WACZ;
    delete process.env.EVIDENCE_WACZ;
    const { tryBuildMinimalWacz } = await import("./wacz");
    const r = await tryBuildMinimalWacz({ url: "https://example.com", html: "<p>x</p>" });
    assert.equal(r.ok, false);
    if (prev !== undefined) process.env.EVIDENCE_WACZ = prev;
  });
});
