const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}

test("Google authentication reports popup failures without a broken redirect", () => {
  for (const page of [
    "app/account/login/page.tsx",
    "app/account/signup/page.tsx",
  ]) {
    const source = read(page);
    assert.match(source, /code === "auth\/internal-error"/);
    assert.match(source, /Allow popups for this site and try again/);
    assert.doesNotMatch(source, /signInWithRedirect/);
    assert.doesNotMatch(source, /getRedirectResult/);
  }
});
