import {
  DISEASE_DATABASE,
  SYMPTOM_FILTERS,
} from "../data/diagnosisDatabase";
import { validateDiagnosisDatabase } from "../data/diagnosis/validateDatabase";
import { EVIDENCE_VALIDATION_ERRORS } from "../data/diagnosis/evidence";
import { validateClinicalAudits } from "../data/diagnosis/audit";
import {
  getAllCorrectionSafetyResults,
  validateClinicalCorrections,
} from "../data/diagnosis/corrections";
import { validateDiseaseResearch } from "../data/diagnosis/research";
import { validateResearchFindings } from "../data/diagnosis/research/validateFindings";
import { validateEditionComparisons } from "../data/diagnosis/research/editionComparison";
import { validatePrimaryTextInspections } from "../data/diagnosis/research/primaryTextInspection";
import { validateClassicalVerifications } from "../data/diagnosis/research/classicalVerification";
import { validateEvidenceBackedConditions } from "../data/diagnosis/evidenceBackedConditions";

type Check = { name: string; errors: string[] };

const databaseIssues = validateDiagnosisDatabase(
  DISEASE_DATABASE,
  SYMPTOM_FILTERS,
);

const safetyErrors = getAllCorrectionSafetyResults().flatMap((result) =>
  result.issues
    .filter((issue) => issue.severity === "critical")
    .map((issue) => `${result.correctionId}: ${issue.message}`),
);

const checks: Check[] = [
  {
    name: "diagnosis database",
    errors: databaseIssues
      .filter((issue) => issue.severity === "error")
      .map((issue) => `${issue.location}: ${issue.message}`),
  },
  { name: "evidence registry", errors: EVIDENCE_VALIDATION_ERRORS },
  { name: "clinical audits", errors: validateClinicalAudits() },
  { name: "clinical corrections", errors: validateClinicalCorrections() },
  { name: "correction safety gate", errors: safetyErrors },
  { name: "disease research", errors: validateDiseaseResearch() },
  { name: "research findings", errors: validateResearchFindings() },
  { name: "edition comparisons", errors: validateEditionComparisons() },
  {
    name: "primary-text inspections",
    errors: validatePrimaryTextInspections(),
  },
  {
    name: "classical verifications",
    errors: validateClassicalVerifications(),
  },
  {
    name: "evidence-backed public conditions",
    errors: validateEvidenceBackedConditions(SYMPTOM_FILTERS),
  },
];

const failures = checks.filter((check) => check.errors.length > 0);

for (const check of checks) {
  console.log(`${check.errors.length === 0 ? "PASS" : "FAIL"} ${check.name}`);
  for (const error of check.errors) console.error(`  - ${error}`);
}

const warnings = databaseIssues.filter((issue) => issue.severity === "warning");
for (const warning of warnings) {
  console.warn(`WARN ${warning.location}: ${warning.message}`);
}

if (failures.length > 0) {
  process.exitCode = 1;
} else {
  console.log(`Clinical validation passed (${warnings.length} warning(s)).`);
}
