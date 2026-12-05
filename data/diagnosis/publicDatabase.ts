
import type {
  DiseaseProfile,
  SystemClusterId,
} from "../diagnosisDatabase";

export interface PublicDiseaseProfile {
  id: string;
  cluster: SystemClusterId;
  hindiName: string;
  sanskritName: string;
  kind: "evidence_backed" | "classical_reference";
  summary: string;
  commonSymptoms: string[];
  redFlags: string[];
  keywords: string[];
  matchingFilterIds: string[];
}

export function toPublicDisease(
  disease: DiseaseProfile
): PublicDiseaseProfile {
  return {
    id: disease.id,
    cluster: disease.cluster,
    hindiName: disease.hindiName,
    sanskritName: disease.sanskritName,
    kind: "classical_reference",
    summary:
      "Classical Ayurvedic condition retained for comparative educational study. Modern equivalence, diagnosis and treatment require independent clinical review.",
    commonSymptoms: [],
    redFlags: [],
    keywords: [
      disease.sanskritName,
      disease.hindiName,
    ],
    matchingFilterIds: [...disease.matchingFilterIds],
  };
}
