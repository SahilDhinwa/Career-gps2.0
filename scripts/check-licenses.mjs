import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const store = path.join(process.cwd(), "node_modules", ".pnpm");
const denied = /(?:^|\s|\()A?GPL(?:-|\s|$)/i;
const findings = [];
for (const entry of await readdir(store, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const modules = path.join(store, entry.name, "node_modules");
  let packages;
  try { packages = await readdir(modules); } catch { continue; }
  for (const packageName of packages) {
    if (packageName.startsWith("@")) continue;
    try {
      const manifest = JSON.parse(await readFile(path.join(modules, packageName, "package.json"), "utf8"));
      const license = typeof manifest.license === "string" ? manifest.license : "UNKNOWN";
      if (denied.test(license) && !/\bOR\b/i.test(license)) findings.push(`${manifest.name}@${manifest.version}: ${license}`);
    } catch { /* package aliases and bins have no manifest */ }
  }
}
if (findings.length) {
  console.error(`Release-blocking licenses:\n${findings.join("\n")}`);
  process.exitCode = 1;
} else console.log("Dependency license policy passed.");
