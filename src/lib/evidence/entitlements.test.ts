import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getEvidencePlan,
  isEvidencePlanId,
  EVIDENCE_PLANS,
} from "./plans";
import {
  isEntitlementBillable,
  type EvidenceEntitlement,
} from "./entitlements";

describe("evidence plans catalog", () => {
  it("has starter/pro/business with expected allowances", () => {
    assert.equal(EVIDENCE_PLANS.length, 3);
    assert.equal(getEvidencePlan("starter").packsPerMonth, 40);
    assert.equal(getEvidencePlan("pro").packsPerMonth, 150);
    assert.equal(getEvidencePlan("business").packsPerMonth, 600);
    assert.equal(getEvidencePlan("starter").priceUsd, 19);
    assert.equal(getEvidencePlan("business").rateLimitPerMin, 160);
  });

  it("isEvidencePlanId guards", () => {
    assert.equal(isEvidencePlanId("starter"), true);
    assert.equal(isEvidencePlanId("enterprise"), false);
  });
});

describe("entitlement billable gate", () => {
  const base: EvidenceEntitlement = {
    userId: "u1",
    plan: "starter",
    stripeSubscriptionId: "sub_1",
    stripePriceId: "price_1",
    status: "active",
    packsPerMonth: 40,
    packsUsedPeriod: 0,
    packsRemaining: 40,
    periodStart: null,
    periodEnd: null,
    defaultRetentionDays: 90,
    updatedAt: new Date().toISOString(),
  };

  it("active and trialing are billable", () => {
    assert.equal(isEntitlementBillable(base), true);
    assert.equal(isEntitlementBillable({ ...base, status: "trialing" }), true);
  });

  it("canceled and past_due are not billable for allowance", () => {
    assert.equal(isEntitlementBillable({ ...base, status: "canceled" }), false);
    assert.equal(isEntitlementBillable({ ...base, status: "past_due" }), false);
    assert.equal(isEntitlementBillable(null), false);
  });

  it("allowance remaining math", () => {
    const used = { ...base, packsUsedPeriod: 39, packsRemaining: 1 };
    assert.equal(used.packsUsedPeriod < used.packsPerMonth, true);
    const exhausted = { ...base, packsUsedPeriod: 40, packsRemaining: 0 };
    assert.equal(exhausted.packsUsedPeriod < exhausted.packsPerMonth, false);
  });
});
