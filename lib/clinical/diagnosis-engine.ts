import { EVIDENCE_BACKED_CONDITIONS } from "../../data/diagnosis/evidenceBackedConditions";
import { SYMPTOM_FILTERS, type SystemClusterId } from "../../data/diagnosisDatabase";
import { CLINICAL_SAFETY_ALERTS } from "../../data/diagnosis/clinicalSafety";

export const DIAGNOSIS_ENGINE_VERSION = "research-rules-2026.12.8";
const AMBIGUITY_MARGIN = 8;
const validFilters = new Map(SYMPTOM_FILTERS.map((filter) => [filter.id, filter]));

const WEIGHTS = {
  symptom: 4,
  pariksha: 3,
  upashaya: 2,
} as const;

export interface DiagnosisEngineInput {
  cluster: Exclude<SystemClusterId, "all">;
  selectedFilterIds: string[];
  safetyAlertIds?: string[];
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
  if (CLINICAL_SAFETY_ALERTS.some(({ id }) => input.safetyAlertIds?.includes(id))) {
    return {
      candidate: null,
      runnerUpIds: [],
      insufficientReason: "An urgent finding was recorded. Pause research matching and follow the appropriate clinical escalation pathway.",
    };
  }

  const selected = Array.from(new Set(input.selectedFilterIds))
    .filter((id) => validFilters.has(id))
    .filter((id) => {
      const filter = validFilters.get(id)!;
      return filter.cluster === input.cluster || filter.cluster === "all";
    });
  if (selected.length < 2) {
    return {
      candidate: null,
      runnerUpIds: [],
      insufficientReason:
        "Select at least two distinct findings before matching.",
    };
  }

  const selectedWeight = selected.reduce((sum, id) => sum + WEIGHTS[validFilters.get(id)!.category], 0);
  const scored = EVIDENCE_BACKED_CONDITIONS
    .filter((condition) => condition.cluster === input.cluster &&
      !condition.excludedFilterIds?.some((id) => selected.includes(id)))
    .map((condition) => {
      const matched = selected.filter((id) => condition.matchingFilterIds.includes(id));
      const unmatched = selected.filter((id) => !condition.matchingFilterIds.includes(id));
      const matchedWeight = matched.reduce(
        (sum, id) => sum + WEIGHTS[validFilters.get(id)!.category],
        0
      );
      const conditionWeight = condition.matchingFilterIds.reduce(
        (sum, id) => sum + (validFilters.has(id) ? WEIGHTS[validFilters.get(id)!.category] : 1),
        0
      );
      const coverage = matchedWeight / Math.max(1, selectedWeight);
      const conditionSpecificity = matchedWeight / Math.max(1, conditionWeight);
      const compatibleBasis = condition.requiresSymptom === false || matched.some(
        (id) => validFilters.get(id)?.category === "symptom"
      );
      const synergyBonus = matched.length >= 3 ? 0.12 : matched.length === 2 ? 0.06 : 0;
      const conflictPenalty = unmatched.length * 0.07;
      const raw = compatibleBasis
        ? coverage * 0.62 + conditionSpecificity * 0.38 + synergyBonus - conflictPenalty
        : 0;
      return {
        condition,
        matched,
        unmatched,
        compatibleBasis,
        hasRequiredFindings: condition.requiredFilterIds?.every((id) => selected.includes(id)) ?? true,
        fitScore: Math.max(0, Math.min(100, Math.round(raw * 100))),
      };
    })
    .filter((item) => item.compatibleBasis && item.matched.length >= 2 && item.fitScore >= 42);
  const eligible = scored
    .filter((item) => item.hasRequiredFindings)
    .sort((a, b) => b.fitScore - a.fitScore || b.matched.length - a.matched.length);

  const [best, second] = eligible;
  if (!best) {
    return {
      candidate: null,
      runnerUpIds: [],
      insufficientReason: scored.length
        ? "A distinguishing finding is still missing for the closest research pattern. Add only findings already observed or continue the assessment without a candidate."
        : "The selected findings do not reach the research threshold for a candidate. Continue independent clinical assessment.",
    };
  }

  if (second && best.fitScore - second.fitScore <= AMBIGUITY_MARGIN) {
    return {
      candidate: null,
      runnerUpIds: eligible.slice(0, 4).map(({ condition }) => condition.id),
      insufficientReason: "Several research patterns fit these findings similarly. Add only independently observed findings or continue the assessment without a candidate.",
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
    runnerUpIds: eligible.slice(1, 4).map((item) => item.condition.id),
    insufficientReason: null,
  };
}
