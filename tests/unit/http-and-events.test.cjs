const test = require("node:test");
const assert = require("node:assert/strict");

test("bounded body rejects declared and streamed overflow", async () => {
  const { BodyLimitError, readBoundedText } = await import("../../lib/http/bounded-body.ts");
  await assert.rejects(
    readBoundedText(new Request("https://example.test", { method: "POST", headers: { "content-length": "9" }, body: "123456789" }), 8),
    BodyLimitError,
  );
  await assert.rejects(
    readBoundedText(new Request("https://example.test", { method: "POST", body: "123456789" }), 8),
    BodyLimitError,
  );
});

test("product event schema rejects free text, identifiers and unknown fields", async () => {
  const { isProductEvent } = await import("../../lib/analytics/events.ts");
  assert.equal(isProductEvent({ name: "page_view", route: "/pricing" }), true);
  assert.equal(isProductEvent({ name: "checkout_success", planId: "annual", value: 199900 }), true);
  assert.equal(isProductEvent({ name: "search", query: "private health query" }), false);
  assert.equal(isProductEvent({ name: "unknown" }), false);
  assert.equal(isProductEvent({ name: "content_open", contentId: "spaces are rejected" }), false);
});
