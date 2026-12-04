const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();
const notesRoot = path.join(root, "app/short-notes");

function sourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const location = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(location);
    return entry.name.endsWith(".tsx") ? [location] : [];
  });
}

test("handwritten notes display a shared emergency safety notice", () => {
  const canvas = fs.readFileSync(path.join(root, "components/HandwrittenCanvas.tsx"), "utf8");

  assert.match(canvas, /Educational safety note/);
  assert.match(canvas, /Do not induce vomiting/);
  assert.match(canvas, /cut, suck, burn, or tightly bandage a bite/);
});

test("known unsafe or obsolete clinical instructions do not return", () => {
  const corpus = sourceFiles(notesRoot)
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");

  const obsoleteInstructions = [
    /Induce vomiting \(Mustard powder\)/i,
    /Universal antidote \(Activated charcoal/i,
    /Potassium Ferrocyanide[^\n]{0,80}(?:lavage|stomach wash)/i,
    /Neostigmine\s*\/\s*Pilocarpine/i,
    /crepe bandage instead/i,
    /gastric lavage CAN be done/i,
    /MRI of the Lumbosacral spine is the gold standard/i,
    /strongly confirms the diagnosis/i,
    /Widal Test \(antibodies, useful/i,
  ];

  for (const pattern of obsoleteInstructions) {
    assert.doesNotMatch(corpus, pattern);
  }
});
