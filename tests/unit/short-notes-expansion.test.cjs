const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}

test("new short-note subjects publish syllabus-linked chapter hubs", () => {
  const master = read("app/short-notes/page.tsx");
  assert.match(master, /link: "\/short-notes\/dravyaguna"[\s\S]{0,100}isReady: true/);
  assert.match(master, /link: "\/short-notes\/rasa-shastra"[\s\S]{0,100}isReady: true/);

  const expectedPages = [
    "app/short-notes/dravyaguna/rasapanchaka/page.tsx",
    "app/short-notes/dravyaguna/shadrasa/page.tsx",
    "app/short-notes/dravyaguna/virya-vipaka-prabhava/page.tsx",
    "app/short-notes/rasa-shastra/prakriya-paribhasha/page.tsx",
    "app/short-notes/rasa-shastra/bhasma-pariksha/page.tsx",
    "app/short-notes/rasa-shastra/parada-ashta-samskara/page.tsx",
    "app/short-notes/rasa-shastra/panchavidha-kashaya-kalpana/page.tsx",
  ];

  for (const page of expectedPages) {
    const source = read(page);
    assert.match(source, /<ExamNotePage/);
    assert.match(source, /sourceUrl=\{SOURCE\}/);
    assert.match(source, /examTargets=\{/);
  }

  const sharedHub = read("components/short-notes/ShortNotesSubjectHub.tsx");
  assert.doesNotMatch(sharedHub, /<p[^>]*opacity-[^>]*>\{chapter\.subtitle\}<\/p>/);
});

test("high-yield enumerations retain their required order", () => {
  const parada = read("app/short-notes/rasa-shastra/parada-ashta-samskara/page.tsx");
  assert.match(parada, /\["Swedana", "Mardana", "Murchchhana", "Utthapana", "Patana", "Rodhana", "Niyamana", "Dipana"\]/);

  const kashaya = read("app/short-notes/rasa-shastra/panchavidha-kashaya-kalpana/page.tsx");
  for (const term of ["Svarasa", "Kalka", "Kvatha", "Hima", "Phanta"]) assert.match(kashaya, new RegExp(`\\["${term}"`));

  const shadrasa = read("app/short-notes/dravyaguna/shadrasa/page.tsx");
  for (const rasa of ["Madhura", "Amla", "Lavana", "Katu", "Tikta", "Kashaya"]) assert.match(shadrasa, new RegExp(rasa));
});

test("Rasashastra notes prohibit unsupervised preparation", () => {
  const noteFiles = [
    "app/short-notes/rasa-shastra/prakriya-paribhasha/page.tsx",
    "app/short-notes/rasa-shastra/bhasma-pariksha/page.tsx",
    "app/short-notes/rasa-shastra/parada-ashta-samskara/page.tsx",
    "app/short-notes/rasa-shastra/panchavidha-kashaya-kalpana/page.tsx",
  ];
  const corpus = noteFiles.map(read).join("\n");
  assert.match(corpus, /not manufacturing instructions/i);
  assert.match(corpus, /must never be attempted outside an authorised laboratory/i);
  assert.match(corpus, /not patient-specific preparation/i);
});
