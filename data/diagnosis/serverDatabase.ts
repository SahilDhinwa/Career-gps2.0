import "server-only";

import { DISEASE_DATABASE, SYSTEM_CLUSTERS, type DiseaseProfile } from "../diagnosisDatabase";
import { requireAdmin } from "../../lib/auth/admin";
import { requireReviewer } from "../../lib/auth/reviewer";
import { EVIDENCE_BACKED_CONDITIONS } from "./evidenceBackedConditions";

type DirectoryCondition = Pick<DiseaseProfile, "id" | "cluster" | "hindiName"> & {
  name: string;
  status: "research" | "archived";
};

export async function getAdminConditionDirectory() {
  await requireAdmin();

  const conditions: DirectoryCondition[] = [
    ...EVIDENCE_BACKED_CONDITIONS.map(({ id, name, hindiName, cluster }) => ({
      id, name, hindiName, cluster, status: "research" as const,
    })),
    ...DISEASE_DATABASE.map(({ id, sanskritName, hindiName, cluster }) => ({
      id, name: sanskritName, hindiName, cluster, status: "archived" as const,
    })),
  ];

  return {
    conditions: conditions.sort((a, b) => a.name.localeCompare(b.name, "en")),
    bodyAreas: SYSTEM_CLUSTERS.filter(({ id }) => id !== "all").map(({ id, name }) => ({ id, name })),
  };
}

export type AdminConditionDirectory = Awaited<ReturnType<typeof getAdminConditionDirectory>>;

export async function getReviewerDiseaseData() {
  await requireReviewer();

  return DISEASE_DATABASE.map((disease) => ({
    ...disease,
    matchingFilterIds: [...disease.matchingFilterIds],
  }));
}
