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
