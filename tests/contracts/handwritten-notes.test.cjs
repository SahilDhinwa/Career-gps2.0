const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

test("short notes load and apply their handwritten font", () => {
  const layout = fs.readFileSync(path.join(root, "app/short-notes/layout.tsx"), "utf8");
  const canvas = fs.readFileSync(path.join(root, "components/HandwrittenCanvas.tsx"), "utf8");

  assert.match(layout, /import\s+\{\s*Kalam\s*\}\s+from\s+["']next\/font\/google["']/);
  assert.match(layout, /variable:\s*["']--font-kalam["']/);
  assert.match(layout, /className=\{handwrittenFont\.variable\}/);
  assert.match(canvas, /var\(--font-kalam\)/);
});
