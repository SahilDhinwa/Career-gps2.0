export type ClinicalModuleId =
  | "daily-regimen"
  | "diagnostics"
  | "gateway-curriculum";

export interface ClinicalReviewRecord {
  status: "suspended" | "approved";
  reviewerName: string | null;
  reviewerCredential: string | null;
  reviewedAt: string | null;
  evidenceVersion: string;
}

export const CLINICAL_REVIEWS: Record<ClinicalModuleId, ClinicalReviewRecord> = {
  "daily-regimen": {
    status: "suspended",
    reviewerName: null,
    reviewerCredential: null,
    reviewedAt: null,
    evidenceVersion: "unreviewed-2026-12-02",
  },
  diagnostics: {
    status: "suspended",
    reviewerName: null,
    reviewerCredential: null,
    reviewedAt: null,
    evidenceVersion: "unreviewed-2026-12-02",
  },
  "gateway-curriculum": {
    status: "suspended",
    reviewerName: null,
    reviewerCredential: null,
    reviewedAt: null,
    evidenceVersion: "unreviewed-2026-12-02",
  },
};

export function isClinicallyApproved(moduleId: ClinicalModuleId): boolean {
  const review = CLINICAL_REVIEWS[moduleId];
  return Boolean(
    review.status === "approved" &&
      review.reviewerName &&
      review.reviewerCredential &&
      review.reviewedAt
  );
}
