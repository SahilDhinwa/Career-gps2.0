const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

describe("payment state policy", () => {
  it("is monotonic and replay-safe", async () => {
    const { paymentTransitionAllowed } = await import("../../lib/payments/state-machine.ts");
    assert.equal(paymentTransitionAllowed("created", "paid"), true);
    assert.equal(paymentTransitionAllowed("failed", "paid"), true);
    assert.equal(paymentTransitionAllowed("paid", "failed"), false);
    assert.equal(paymentTransitionAllowed("refunded", "paid"), false);
    assert.equal(paymentTransitionAllowed("paid", "paid"), true);
  });

  it("rejects wrong provider facts and uncaptured payments", async () => {
    const { validateCapturedPayment } = await import("../../lib/payments/state-machine.ts");
    const valid = { providerOrderId: "o1", expectedOrderId: "o1", amountPaise: 100, expectedAmountPaise: 100, currency: "INR", expectedCurrency: "INR", captured: true, status: "captured" };
    assert.equal(validateCapturedPayment(valid), "ok");
    assert.equal(validateCapturedPayment({ ...valid, amountPaise: 99 }), "amount");
    assert.equal(validateCapturedPayment({ ...valid, currency: "USD" }), "currency");
    assert.equal(validateCapturedPayment({ ...valid, providerOrderId: "other" }), "order");
    assert.equal(validateCapturedPayment({ ...valid, captured: false, status: "authorized" }), "uncaptured");
  });

  it("stacks renewals and revokes only for full refund/dispute", async () => {
    const { extendedExpiry, adverseEventRevokesAccess } = await import("../../lib/payments/state-machine.ts");
    assert.equal(extendedExpiry(1_000, 2_000, 1), 2_000 + 86_400_000);
    assert.equal(extendedExpiry(2_000, 1_000, 1), 2_000 + 86_400_000);
    assert.equal(adverseEventRevokesAccess("full_refund"), true);
    assert.equal(adverseEventRevokesAccess("dispute"), true);
    assert.equal(adverseEventRevokesAccess("partial_refund"), false);
  });
});
