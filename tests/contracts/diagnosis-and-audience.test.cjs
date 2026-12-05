const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

test("diagnosis hub ships a scalable source-linked evidence library", () => {
  const conditions = fs.readFileSync(
    path.join(root, "data/diagnosis/evidenceBackedConditions.ts"),
    "utf8"
  );
  const client = fs.readFileSync(
    path.join(root, "components/diagnosis/DiagnosisHubClient.tsx"),
    "utf8"
  );

  assert.ok((conditions.match(/id: "evidence-/g) || []).length >= 13);
  assert.match(conditions, /https:\/\/(www\.)?(nice|who|cdc)\./);
  assert.match(conditions, /validateEvidenceBackedConditions/);
  assert.match(client, /Filter by body area, main symptom,/);
  assert.match(client, /Relief, trigger or observed sign/);
  assert.match(client, /RESULT_PAGE_SIZE = 8/);
  assert.match(client, /Show \{Math\.min/);
});

test("signup offers three non-privileged learning audiences", () => {
  const audiences = fs.readFileSync(
    path.join(root, "lib/auth/audience.ts"),
    "utf8"
  );
  const signup = fs.readFileSync(
    path.join(root, "app/account/signup/page.tsx"),
    "utf8"
  );

  assert.match(audiences, /id: "clinical"/);
  assert.match(audiences, /id: "exam"/);
  assert.match(audiences, /id: "explorer"/);
  assert.match(signup, /does not verify medical credentials or grant clinical permissions/);
  assert.match(signup, /ensureScholarProfile\([\s\S]*audience/);
});
