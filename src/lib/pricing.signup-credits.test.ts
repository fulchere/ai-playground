import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SIGNUP_CREDITS } from "./pricing";
import { SIGNUP_CREDITS_LINE } from "./marketing/billing-copy";

describe("SIGNUP_CREDITS", () => {
  it("equals 1,000", () => {
    assert.equal(SIGNUP_CREDITS, 1_000);
  });
});

describe("SIGNUP_CREDITS_LINE", () => {
  it("describes one-time signup grant", () => {
    assert.match(SIGNUP_CREDITS_LINE, /to start/i);
    assert.doesNotMatch(SIGNUP_CREDITS_LINE, /month/i);
  });
});
