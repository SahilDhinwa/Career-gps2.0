const { it } = require("node:test");
const assert = require("node:assert/strict");

it("matches the production Pro access matrix", async () => {
  const { canAccessPro, expectedProtectedStatus } = await import("../../lib/auth/entitlement-policy.ts");
  const matrix = {
    anonymous: false, free: false, active: true, expired: false,
    refunded: false, disputed: false, manual_unlimited: true, admin: true,
  };
  for (const [subject, expected] of Object.entries(matrix)) {
    assert.equal(canAccessPro(subject), expected, subject);
    assert.equal(expectedProtectedStatus(subject), subject === "anonymous" ? 302 : expected ? 200 : 403);
  }
});
