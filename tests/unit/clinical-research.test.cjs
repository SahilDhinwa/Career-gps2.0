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

test("a symptom and a distinct trigger reach each newly added research pattern", async () => {
  const { runDiagnosisEngine } = await import("../../lib/clinical/diagnosis-engine.ts");
  const scenarios = [
    ["head", "sym-brief-spinning-vertigo", "upa-vertigo-head-position", "evidence-posterior-canal-bppv"],
    ["respiratory", "sym-itchy-nose-clear-discharge", "upa-nasal-symptoms-allergen-exposure", "evidence-allergic-rhinitis"],
    ["joints", "sym-medial-plantar-heel-pain", "upa-heel-pain-first-steps", "evidence-plantar-fasciitis"],
  ];
  for (const [cluster, symptom, trigger, condition] of scenarios) {
    const result = runDiagnosisEngine({ cluster, selectedFilterIds: [symptom, trigger] });
    assert.equal(result.candidate?.id, condition);
    assert.deepEqual(result.candidate?.matchedFilterIds, [symptom, trigger]);
    assert.equal(runDiagnosisEngine({ cluster, selectedFilterIds: [symptom, symptom] }).candidate, null);
  }

  assert.equal(runDiagnosisEngine({
    cluster: "head",
    selectedFilterIds: ["sym-brief-spinning-vertigo", "upa-worse-routine-activity"],
  }).candidate, null);
});

test("current written references accept study codes and initials and reject plain names and phone numbers", async () => {
  const { isCodedPatientReference } = await import("../../lib/clinical/patient-reference.ts");
  for (const reference of ["OPD-2026-014", "  QA07 ", "AB"]) assert.equal(isCodedPatientReference(reference), true);
  for (const reference of ["", "Full Patient Name", "9990000123", "name@example.test"]) assert.equal(isCodedPatientReference(reference), false);
});
