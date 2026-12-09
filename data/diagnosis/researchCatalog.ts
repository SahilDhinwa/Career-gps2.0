import { SYMPTOM_FILTERS } from "../diagnosisDatabase";
import { EVIDENCE_BACKED_CONDITIONS } from "./evidenceBackedConditions";

export function getClinicalResearchCatalog() {
  const supportedIds = new Set(EVIDENCE_BACKED_CONDITIONS.flatMap((condition) => condition.matchingFilterIds));
  return {
    conditions: EVIDENCE_BACKED_CONDITIONS.map(({ id, cluster, summary, matchingFilterIds, requiredFilterIds, requiresSymptom, references }) => ({
      id, cluster, summary, matchingFilterIds, requiredFilterIds, requiresSymptom, references,
    })),
    filters: SYMPTOM_FILTERS.filter(({ id }) => supportedIds.has(id)),
  };
}

export type ClinicalResearchCatalog = ReturnType<typeof getClinicalResearchCatalog>;
