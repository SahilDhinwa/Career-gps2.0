const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = process.cwd();

test("diagnosis hub ships a credential-gated outcome-validation workflow", () => {
  const conditions = fs.readFileSync(
    path.join(root, "data/diagnosis/evidenceBackedConditions.ts"),
    "utf8"
  );
  const client = fs.readFileSync(
    path.join(root, "components/diagnosis/DiagnosisHubClient.tsx"),
    "utf8"
  );

  assert.ok((conditions.match(/id: "evidence-/g) || []).length >= 27);
  assert.match(conditions, /https:\/\/(www\.)?(nice|who|cdc)\./);
  assert.match(conditions, /validateEvidenceBackedConditions/);
  assert.match(client, /Verified professionals only/);
  assert.match(client, /Diagnostic candidate &amp; outcome validation/);
  assert.match(client, /Body area/);
  assert.match(client, /Choose body area or system/);
  assert.match(client, /Main symptom/);
  assert.match(client, /Relief, trigger or observed sign/);
  assert.match(client, /Patient outcome cards/);
  assert.doesNotMatch(client, /RESULT_PAGE_SIZE/);
});

test("signup separates doctors and interns and collects credentials after selection", () => {
  const audiences = fs.readFileSync(
    path.join(root, "lib/auth/audience.ts"),
    "utf8"
  );
  const signup = fs.readFileSync(
    path.join(root, "app/account/signup/page.tsx"),
    "utf8"
  );

  assert.match(audiences, /id: "doctor"/);
  assert.match(audiences, /id: "intern"/);
  assert.match(audiences, /id: "exam"/);
  assert.match(audiences, /id: "explorer"/);
  assert.match(signup, /Professional verification/);
  assert.match(signup, /Intern verification/);
  assert.match(signup, /Supervisor registration number/);
  assert.match(signup, /remain locked until an administrator verifies/);
  assert.match(signup, /Continue to signup/);
  assert.match(signup, /Change account type/);
  assert.match(signup, /ensureScholarProfile\([\s\S]*audience/);
});
