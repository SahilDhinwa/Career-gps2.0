const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}

test("the content security policy permits the Firebase popup script and frames", async () => {
  const nextConfig = require("../../next.config.js");
  const siteHeaders = (await nextConfig.headers()).find(({ source }) => source === "/(.*)");
  const policy = siteHeaders.headers.find(({ key }) => key === "Content-Security-Policy");
  const directives = new Map(policy.value.split("; ").map((directive) => {
    const [name, ...sources] = directive.split(" ");
    return [name, sources];
  }));

  assert.ok(directives.get("script-src").includes("https://apis.google.com"));
  const frames = directives.get("frame-src");
  assert.ok(frames.includes("https://*.firebaseapp.com"));
  assert.ok(frames.includes("https://*.web.app"));
});

test("Firebase keeps the configured project authentication domain", () => {
  const source = read("lib/firebase.ts");

  assert.match(
    source,
    /authDomain: process\.env\.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN/
  );
  assert.doesNotMatch(source, /NEXT_PUBLIC_SITE_URL/);
});
