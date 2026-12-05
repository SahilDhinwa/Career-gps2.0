
import "server-only";

import {
  DISEASE_DATABASE,
  SYMPTOM_FILTERS,
} from "../diagnosisDatabase";

import {
  toPublicDisease,
} from "./publicDatabase";
import { EVIDENCE_BACKED_CONDITIONS } from "./evidenceBackedConditions";
import { EVIDENCE_CLAIMS } from "./evidence/claims";
import { EVIDENCE_SOURCES } from "./evidence/sources";

import { requireReviewer } from "../../lib/auth/reviewer";

export function getPublicDiagnosisData() {
  const evidenceConditions = EVIDENCE_BACKED_CONDITIONS.map((condition) => ({
    id: condition.id,
    cluster: condition.cluster,
    hindiName: condition.hindiName,
    sanskritName: condition.name,
    kind: "evidence_backed" as const,
    summary: condition.summary,
    commonSymptoms: [...condition.commonSymptoms],
    redFlags: [...condition.redFlags],
    keywords: [...condition.keywords],
    matchingFilterIds: [...condition.matchingFilterIds],
  }));

  const sourceById = new Map(
    EVIDENCE_SOURCES.map((source) => [source.id, source])
  );

  const legacyReferences = EVIDENCE_CLAIMS.reduce<
    Record<string, {
      id: string;
      sourceTitle: string;
      sourceUrl: string;
      locator: string;
      finding: string;
      safetyNote: string;
      status: string;
      tradition: "modern_clinical";
    }[]>
  >((result, claim) => {
    if (
      claim.assessment !== "supported" &&
      claim.assessment !== "partially_supported"
    ) {
      return result;
    }

    for (const citation of claim.citations) {
      const source = sourceById.get(citation.sourceId);
      if (!source?.url) continue;

      const entries = result[claim.diseaseId] ?? [];
      entries.push({
        id: `${claim.id}-${citation.sourceId}`,
        sourceTitle: `${source.publisher} — ${source.title}`,
        sourceUrl: source.url,
        locator: citation.locator,
        finding: claim.statement,
        safetyNote:
          claim.review.notes ||
          "This source supports the individual statement, not equivalence with a classical Ayurvedic condition.",
        status: claim.review.status,
        tradition: "modern_clinical",
      });
      result[claim.diseaseId] = entries;
    }

    return result;
  }, {});

  const conditionReferences = Object.fromEntries(
    EVIDENCE_BACKED_CONDITIONS.map((condition) => [
      condition.id,
      condition.references.map((reference) => ({ ...reference })),
    ])
  );

  return {
    diseases: DISEASE_DATABASE.map(toPublicDisease),

    evidenceConditions,

    references: {
      ...legacyReferences,
      ...conditionReferences,
    },

    filters: SYMPTOM_FILTERS.map((filter) => ({
      id: filter.id,
      label: filter.label,
      hindi: filter.hindi,
      cluster: filter.cluster,
      category: filter.category,
    })),
  };
}

export async function getReviewerDiseaseData() {
  await requireReviewer();

  return DISEASE_DATABASE.map((disease) => ({
    ...disease,
    matchingFilterIds: [...disease.matchingFilterIds],
  }));
}
