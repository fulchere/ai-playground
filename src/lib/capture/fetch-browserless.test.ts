import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSyntheticPseoDomain } from "@/lib/pseo/synthetic-targets";
import {
  BrowserlessRateLimitError,
  isTransientBrowserlessError,
} from "@/lib/capture/fetch-browserless";

describe("isSyntheticPseoDomain", () => {
  it("matches padding subdomains and apex", () => {
    assert.equal(isSyntheticPseoDomain("app128.example-saas.io"), true);
    assert.equal(
      isSyntheticPseoDomain("https://app18.example-saas.io/path"),
      true,
    );
    assert.equal(isSyntheticPseoDomain("example-saas.io"), true);
  });

  it("rejects real targets", () => {
    assert.equal(isSyntheticPseoDomain("example.com"), false);
    assert.equal(isSyntheticPseoDomain("https://deel.com"), false);
    assert.equal(isSyntheticPseoDomain("not-example-saas.io"), false);
  });
});

describe("isTransientBrowserlessError", () => {
  it("retries network, 5xx, timeout, and rate limits", () => {
    assert.equal(
      isTransientBrowserlessError(
        new Error("Browserless fetch failed (screenshot): connect ETIMEDOUT"),
      ),
      true,
    );
    assert.equal(
      isTransientBrowserlessError(new Error("Browserless error: 500 — boom")),
      true,
    );
    assert.equal(
      isTransientBrowserlessError(new Error("Browserless timeout")),
      true,
    );
    assert.equal(
      isTransientBrowserlessError(
        new BrowserlessRateLimitError("Browserless rate limited (429)"),
      ),
      true,
    );
  });

  it("does not retry permanent client errors", () => {
    assert.equal(
      isTransientBrowserlessError(
        new Error("Browserless error: 400 — bad url"),
      ),
      false,
    );
    assert.equal(
      isTransientBrowserlessError(
        new Error("BROWSERLESS_URL not configured"),
      ),
      false,
    );
  });
});
