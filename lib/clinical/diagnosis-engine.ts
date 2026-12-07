import { EVIDENCE_BACKED_CONDITIONS } from "../../data/diagnosis/evidenceBackedConditions";
import { SYMPTOM_FILTERS, type SystemClusterId } from "../../data/diagnosisDatabase";

export const DIAGNOSIS_ENGINE_VERSION = "research-rules-2026.12.7";

const WEIGHTS = {
  symptom: 4,
  pariksha: 3,
  upashaya: 2,
} as const;

export interface DiagnosisEngineInput {
  cluster: Exclude<SystemClusterId, "all">;
  selectedFilterIds: string[];
}

export interface DiagnosisCandidate {
  id: string;
  name: string;
  hindiName: string;
  fitScore: number;
  matchedFilterIds: string[];
  unmatchedSelectedFilterIds: string[];
  rationale: string[];
  redFlags: string[];
  engineVersion: string;
}

export interface DiagnosisEngineResult {
  candidate: DiagnosisCandidate | null;
  runnerUpIds: string[];
  insufficientReason: string | null;
}

export function runDiagnosisEngine(
  input: DiagnosisEngineInput
): DiagnosisEngineResult {
  const validFilters = new Map(SYMPTOM_FILTERS.map((filter) => [filter.id, filter]));
  const selected = Array.from(new Set(input.selectedFilterIds))
    .filter((id) => validFilters.has(id))
    .filter((id) => {
      const filter = validFilters.get(id)!;
      return filter.cluster === input.cluster || filter.cluster === "all";
    });
  const selectedSymptoms = selected.filter(
    (id) => validFilters.get(id)?.category === "symptom"
  );

  if (selectedSymptoms.length < 1 || selected.length < 2) {
    return {
      candidate: null,
      runnerUpIds: [],
      insufficientReason:
        "Select at least one main symptom and one additional symptom, trigger or observed sign.",
    };
  }

  const scored = EVIDENCE_BACKED_CONDITIONS
    .filter((condition) => condition.cluster === input.cluster)
    .map((condition) => {
      const matched = selected.filter((id) => condition.matchingFilterIds.includes(id));
      const unmatched = selected.filter((id) => !condition.matchingFilterIds.includes(id));
      const matchedWeight = matched.reduce(
        (sum, id) => sum + WEIGHTS[validFilters.get(id)!.category],
        0
      );
      const selectedWeight = selected.reduce(
        (sum, id) => sum + WEIGHTS[validFilters.get(id)!.category],
        0
      );
      const conditionWeight = condition.matchingFilterIds.reduce(
        (sum, id) => sum + (validFilters.has(id) ? WEIGHTS[validFilters.get(id)!.category] : 1),
        0
      );
      const coverage = matchedWeight / Math.max(1, selectedWeight);
      const conditionSpecificity = matchedWeight / Math.max(1, conditionWeight);
      const symptomMatch = matched.some(
        (id) => validFilters.get(id)?.category === "symptom"
      );
      const synergyBonus = matched.length >= 3 ? 0.12 : matched.length === 2 ? 0.06 : 0;
      const conflictPenalty = unmatched.length * 0.07;
      const raw = symptomMatch
        ? coverage * 0.62 + conditionSpecificity * 0.38 + synergyBonus - conflictPenalty
        : 0;
      return {
        condition,
        matched,
        unmatched,
        symptomMatch,
        fitScore: Math.max(0, Math.min(100, Math.round(raw * 100))),
      };
    })
    .filter((item) => item.symptomMatch && item.matched.length >= 2 && item.fitScore >= 42)
    .sort((a, b) => b.fitScore - a.fitScore || b.matched.length - a.matched.length);

  const best = scored[0];
  if (!best) {
    return {
      candidate: null,
      runnerUpIds: [],
      insufficientReason:
        "The selected findings do not reach the research threshold for a candidate. Continue independent clinical assessment.",
    };
  }

  const rationale = best.matched.map((id) => validFilters.get(id)!.label);
  return {
    candidate: {
      id: best.condition.id,
      name: best.condition.name,
      hindiName: best.condition.hindiName,
      fitScore: best.fitScore,
      matchedFilterIds: best.matched,
      unmatchedSelectedFilterIds: best.unmatched,
      rationale,
      redFlags: [...best.condition.redFlags],
      engineVersion: DIAGNOSIS_ENGINE_VERSION,
    },
    runnerUpIds: scored.slice(1, 4).map((item) => item.condition.id),
    insufficientReason: null,
  };
}
