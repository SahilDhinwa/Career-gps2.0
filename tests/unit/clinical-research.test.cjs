const test = require("node:test");
const assert = require("node:assert/strict");

test("clinical credentials distinguish doctors and supervised interns", async () => {
  const { parseClinicalCredential } = await import("../../lib/clinical/credentials.ts");
  const base = {
    medicalSystem: "ayurveda",
    qualification: "BAMS",
    registrationNumber: "RJ-12345",
    registeringCouncil: "Rajasthan Board of Indian Medicine",
    practiceState: "Rajasthan",
    institution: "Example Hospital",
  };

  assert.equal(parseClinicalCredential({ ...base, applicantType: "doctor" })?.applicantType, "doctor");
  assert.equal(parseClinicalCredential({ ...base, applicantType: "intern" }), null);
  assert.equal(
    parseClinicalCredential({
      ...base,
      applicantType: "intern",
      supervisorName: "Dr Supervisor",
      supervisorRegistrationNumber: "RJ-7890",
      expectedCompletion: "2027-06-30",
    })?.applicantType,
    "intern",
  );
});

test("diagnosis engine requires combined findings and returns deterministic candidates", async () => {
  const { runDiagnosisEngine, DIAGNOSIS_ENGINE_VERSION } = await import("../../lib/clinical/diagnosis-engine.ts");

  const incomplete = runDiagnosisEngine({
    cluster: "head",
    selectedFilterIds: ["sym-throbbing-headache"],
  });
  assert.equal(incomplete.candidate, null);

  const migraine = runDiagnosisEngine({
    cluster: "head",
    selectedFilterIds: [
      "sym-throbbing-headache",
      "sym-nausea-light-sensitivity",
      "upa-worse-routine-activity",
    ],
  });
  assert.equal(migraine.candidate?.id, "evidence-migraine");
  assert.equal(migraine.candidate?.engineVersion, DIAGNOSIS_ENGINE_VERSION);
  assert.ok((migraine.candidate?.fitScore || 0) >= 42);

  const tension = runDiagnosisEngine({
    cluster: "head",
    selectedFilterIds: [
      "sym-bilateral-pressing-headache",
      "upa-not-worse-routine-activity",
    ],
  });
  assert.equal(tension.candidate?.id, "evidence-tension-type-headache");

  const copd = runDiagnosisEngine({
    cluster: "respiratory",
    selectedFilterIds: [
      "sym-chronic-productive-cough-exertional-dyspnoea",
      "par-smoking-biomass-exposure",
      "par-post-bronchodilator-obstruction",
    ],
  });
  assert.equal(copd.candidate?.id, "evidence-copd");

  const appendicitis = runDiagnosisEngine({
    cluster: "gi",
    selectedFilterIds: [
      "sym-migrating-right-lower-abdominal-pain",
      "par-right-lower-quadrant-tenderness",
    ],
  });
  assert.equal(appendicitis.candidate?.id, "evidence-acute-appendicitis");
});

test("evidence records and filter references remain internally valid", async () => {
  const { validateEvidenceBackedConditions } = await import("../../data/diagnosis/evidenceBackedConditions.ts");
  const { SYMPTOM_FILTERS } = await import("../../data/diagnosisDatabase.ts");
  assert.deepEqual(validateEvidenceBackedConditions(SYMPTOM_FILTERS), []);
});
