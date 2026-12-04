import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const store = path.join(process.cwd(), "node_modules", ".pnpm");
const components = new Map();
for (const entry of await readdir(store, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const modules = path.join(store, entry.name, "node_modules");
  let packages;
  try { packages = await readdir(modules); } catch { continue; }
  for (const packageName of packages) {
    if (packageName.startsWith("@")) continue;
    try {
      const manifest = JSON.parse(await readFile(path.join(modules, packageName, "package.json"), "utf8"));
      components.set(`${manifest.name}@${manifest.version}`, {
        type: "library", name: manifest.name, version: manifest.version,
        purl: `pkg:npm/${encodeURIComponent(manifest.name)}@${manifest.version}`,
        licenses: manifest.license ? [{ license: { id: manifest.license } }] : undefined,
      });
    } catch { /* ignore package aliases */ }
  }
}
const sbom = {
  bomFormat: "CycloneDX", specVersion: "1.5", serialNumber: `urn:uuid:${crypto.randomUUID()}`, version: 1,
  metadata: { timestamp: new Date().toISOString(), component: { type: "application", name: "atreya-med", version: "0.1.0" } },
  components: [...components.values()].sort((a, b) => a.name.localeCompare(b.name)),
};
await writeFile("sbom.cdx.json", `${JSON.stringify(sbom, null, 2)}\n`);
console.log(`Wrote sbom.cdx.json with ${components.size} components.`);
