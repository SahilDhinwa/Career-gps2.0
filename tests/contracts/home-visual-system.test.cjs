const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

test("the homepage keeps the verified contribution QR section", () => {
  const page = fs.readFileSync(path.join(root, "app/page.tsx"), "utf8");
  const qrPath = path.join(root, "public/QR_1780487966.png");

  assert.match(page, /support-atreya-heading/);
  assert.match(page, /src="\/QR_1780487966\.png"/);
  assert.ok(fs.existsSync(qrPath));
  assert.ok(fs.statSync(qrPath).size > 10_000);
});

test("the root layout loads the shared brand and multilingual font variables", () => {
  const layout = fs.readFileSync(path.join(root, "app/layout.tsx"), "utf8");

  assert.match(layout, /DM_Sans/);
  assert.match(layout, /Syne/);
  assert.match(layout, /Cinzel/);
  assert.match(layout, /Noto_Sans_Devanagari/);
  assert.match(layout, /--font-devanagari/);
});
