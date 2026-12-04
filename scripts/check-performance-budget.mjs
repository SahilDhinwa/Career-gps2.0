import { readdir, stat } from "node:fs/promises";
import path from "node:path";

async function files(root) {
  const output = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const target = path.join(root, entry.name);
    if (entry.isDirectory()) output.push(...await files(target));
    else output.push(target);
  }
  return output;
}
const chunks = (await files(path.join(process.cwd(), ".next", "static", "chunks"))).filter((file) => file.endsWith(".js"));
const sizes = await Promise.all(chunks.map(async (file) => ({ file, bytes: (await stat(file)).size })));
const total = sizes.reduce((sum, item) => sum + item.bytes, 0);
const oversized = sizes.filter((item) => item.bytes > 750_000);
console.log(`JavaScript chunks: ${(total / 1024 / 1024).toFixed(2)} MiB total; ${sizes.length} files.`);
if (total > 12 * 1024 * 1024 || oversized.length) {
  oversized.forEach((item) => console.error(`Oversized chunk: ${path.basename(item.file)} ${(item.bytes / 1024).toFixed(0)} KiB`));
  process.exitCode = 1;
}
