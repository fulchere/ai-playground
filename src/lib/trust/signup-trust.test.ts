import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  detectSignupProvider,
  evaluateEmailSignupTrust,
  parseEmailMetadata,
  type SignupTrustSignals,
} from "./signup-trust";

function baseSignals(
  overrides: Partial<SignupTrustSignals> = {},
): SignupTrustSignals {
  return {
    userId: "user-1",
    email: "dev@example.com",
    emailVerified: true,
    githubId: null,
    githubUsername: null,
    githubAccountCreatedAt: null,
    githubPublicRepos: null,
    githubFollowers: null,
    signupIp: "1.2.3.4",
    referrerId: null,
    referrerSignupIp: null,
    recentSignupsFromIp: 0,
    referrerSignupsLast7d: 0,
    signupProvider: "email",
    ...overrides,
  };
}

describe("parseEmailMetadata", () => {
  it("returns verified when email_confirmed_at is set", () => {
    const meta = parseEmailMetadata({
      email: "a@b.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
    });
    assert.equal(meta.emailVerified, true);
    assert.equal(meta.email, "a@b.com");
  });

  it("returns verified when only confirmed_at is set", () => {
    const meta = parseEmailMetadata({
      email: "a@b.com",
      confirmed_at: "2026-01-01T00:00:00Z",
    });
    assert.equal(meta.emailVerified, true);
  });

  it("returns unverified when both timestamps are null", () => {
    const meta = parseEmailMetadata({ email: "a@b.com" });
    assert.equal(meta.emailVerified, false);
  });
});

describe("evaluateEmailSignupTrust", () => {
  it("trusts verified email with clean signals", () => {
    const result = evaluateEmailSignupTrust(baseSignals());
    assert.equal(result.trusted, true);
  });

  it("blocks unverified email (BUG 1 regression)", () => {
    const result = evaluateEmailSignupTrust(
      baseSignals({ emailVerified: false }),
    );
    assert.equal(result.trusted, false);
    assert.equal(result.reason, "unverified_anonymous_email");
  });

  it("blocks disposable domains even when verified", () => {
    const result = evaluateEmailSignupTrust(
      baseSignals({ email: "test@mailinator.com" }),
    );
    assert.equal(result.trusted, false);
    assert.equal(result.reason, "disposable_email");
  });
});

describe("detectSignupProvider", () => {
  it("detects email-only signups without GitHub API path", () => {
    const provider = detectSignupProvider({
      identities: [{ provider: "email" }],
      app_metadata: { provider: "email" },
    });
    assert.equal(provider, "email");
  });

  it("detects github signups", () => {
    const provider = detectSignupProvider({
      identities: [{ provider: "github" }],
      app_metadata: { provider: "github" },
    });
    assert.equal(provider, "github");
  });

  it("prefers email when only email identity exists", () => {
    const provider = detectSignupProvider({
      identities: [{ provider: "email" }],
    });
    assert.equal(provider, "email");
  });
});
