const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const config = require("../../next.config.js");

test("global browser security headers are release-strength", async () => {
  const entries = await config.headers();
  const global = entries.find((entry) => entry.source === "/(.*)");
  assert.ok(global);
  const headers = Object.fromEntries(global.headers.map((header) => [header.key.toLowerCase(), header.value]));
  assert.match(headers["content-security-policy"], /default-src 'self'/);
  assert.match(headers["content-security-policy"], /object-src 'none'/);
  assert.match(headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.match(headers["strict-transport-security"], /max-age=63072000/);
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["x-frame-options"], "DENY");
  assert.match(headers["permissions-policy"], /geolocation=\(\)/);
});

test("canonical legacy pages redirect and experimental routes are gated", async () => {
  const root = join(__dirname, "../..");
  const redirects = new Map([
    ["app/diagnosis-hub-server/page.tsx", "/diagnosis-hub"],
    ["app/about-later/page.tsx", "/about"],
    ["app/interactive-topics/terrarium/page.tsx", "/interactive-topics/sketchfab"],
  ]);

  for (const [file, destination] of redirects) {
    const source = readFileSync(join(root, file), "utf8");
    assert.match(source, new RegExp(`redirect\\([\"']${destination.replaceAll("/", "\\/")}[\"']\\)`));
  }

  const siteRedirects = await config.redirects();
  assert.deepEqual(siteRedirects.find(({ source }) => source === "/dincharya"), {
    source: "/dincharya", destination: "/dinacharya", permanent: true,
  });

  const experimental = readFileSync(join(root, "app/experimental/layout.tsx"), "utf8");
  assert.match(experimental, /ENABLE_EXPERIMENTAL_LAB/);
  assert.match(experimental, /notFound\(\)/);
});
