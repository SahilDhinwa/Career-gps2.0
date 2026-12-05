const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}

test("production Firebase auth uses the application domain", () => {
  const source = read("lib/firebase.ts");

  assert.match(source, /process\.env\.NEXT_PUBLIC_SITE_URL/);
  assert.match(source, /new URL\([\s\S]*NEXT_PUBLIC_SITE_URL[\s\S]*\)\.host/);
});

test("Firebase auth helper routes are reverse proxied without a redirect", () => {
  const source = read("next.config.js");

  assert.match(source, /source: "\/__\/auth\/:path\*"/);
  assert.match(
    source,
    /destination: `https:\/\/\$\{firebaseProjectId\}\.firebaseapp\.com\/__\/auth\/:path\*`/
  );
});
