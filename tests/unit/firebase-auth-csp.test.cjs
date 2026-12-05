const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}

test("the content security policy permits Firebase authentication frames", () => {
  const source = read("next.config.js");

  assert.match(
    source,
    /frame-src 'self' https:\/\/\*\.firebaseapp\.com https:\/\/\*\.web\.app/
  );
});

test("Firebase keeps the configured project authentication domain", () => {
  const source = read("lib/firebase.ts");

  assert.match(
    source,
    /authDomain: process\.env\.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN/
  );
  assert.doesNotMatch(source, /NEXT_PUBLIC_SITE_URL/);
});
