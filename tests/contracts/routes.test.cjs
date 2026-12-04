const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();
const appRoot = path.join(root, "app");
const ignoredSourcePrefixes = [
  "app/experimental/",
  "app/e-books/",
  "app/the-unspoken-aura/",
  "app/interactive-topics/sketchfab/",
  "app/interactive-topics/terrarium/",
  "app/about-later/",
];
const redirects = new Set([
  "/interactive-topics/terrarium",
  "/dravyaguna",
  "/diagnosis-hub-server",
  "/dincharya",
  "/about-later",
  "/dinacharya/vega-tracker",
]);

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function routeForPage(file) {
  const relative = path.relative(appRoot, path.dirname(file));
  return relative ? `/${relative.replaceAll(path.sep, "/")}` : "/";
}

const pageRoutes = walk(appRoot)
  .filter((file) => path.basename(file) === "page.tsx")
  .map(routeForPage);

function routeExists(candidate) {
  if (pageRoutes.includes(candidate) || redirects.has(candidate)) return true;
  return pageRoutes.some((route) => {
    if (!route.includes("[")) return false;
    const pattern = route
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\\\[\.\.\.([^\]]+)\\\]/g, ".+")
      .replace(/\\\[([^\]]+)\\\]/g, "[^/]+");
    return new RegExp(`^${pattern}$`).test(candidate);
  });
}

test("static internal links resolve to a page, redirect or API", () => {
  const sourceFiles = [...walk(appRoot), ...walk(path.join(root, "components"))]
    .filter((file) => /\.(?:ts|tsx|js|jsx)$/.test(file));
  const failures = [];
  const matcher = /(?:href|link|route|fileUrl)\s*(?:=|:)\s*["'](\/[^"']*)["']/g;

  for (const file of sourceFiles) {
    const relative = path.relative(root, file).replaceAll(path.sep, "/");
    if (ignoredSourcePrefixes.some((prefix) => relative.startsWith(prefix))) continue;
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(matcher)) {
      const raw = match[1];
      const candidate = raw.split(/[?#]/)[0].replace(/\/$/, "") || "/";
      if (candidate.startsWith("/api/") || /\.[a-z0-9]{2,5}$/i.test(candidate)) continue;
      if (!routeExists(candidate)) failures.push(`${relative}: ${raw}`);
    }
  }

  assert.deepEqual(failures, [], `Broken internal links:\n${failures.join("\n")}`);
});

test("referenced public files exist with exact case", () => {
  const sourceFiles = [...walk(appRoot), ...walk(path.join(root, "components"))]
    .filter((file) => /\.(?:ts|tsx|css)$/.test(file));
  const failures = [];
  const matcher = /["'(](\/(?:[^"')]+\.(?:png|jpe?g|svg|webp|gif|mp3|wav|glb|pdf)))["')]/gi;

  for (const file of sourceFiles) {
    const relative = path.relative(root, file).replaceAll(path.sep, "/");
    if (ignoredSourcePrefixes.some((prefix) => relative.startsWith(prefix))) continue;
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(matcher)) {
      const publicPath = decodeURIComponent(match[1]);
      if (!fs.existsSync(path.join(root, "public", publicPath))) {
        failures.push(`${relative}: ${publicPath}`);
      }
    }
  }
  assert.deepEqual(failures, [], `Missing public assets:\n${failures.join("\n")}`);
});
