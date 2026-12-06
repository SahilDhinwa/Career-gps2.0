import "server-only";

import type { NextRequest } from "next/server";
import { PaymentAuthError, requireAuthenticatedUser } from "../auth/payment-user";
import { getAdminDb } from "../firebase-admin";
import type { ClinicalAccountAudience } from "../auth/audience";

export interface VerifiedClinician {
  uid: string;
  email: string | null;
  name: string | null;
  applicantType: ClinicalAccountAudience;
  accessMode: "independent_research" | "supervised_research";
  isAdmin: boolean;
}

export class ClinicalAccessError extends Error {
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
    this.name = "ClinicalAccessError";
  }
}

export async function getClinicalAccess(request: NextRequest) {
  const user = await requireAuthenticatedUser(request).catch((error: unknown) => {
    if (!(error instanceof PaymentAuthError)) throw error;
    throw new ClinicalAccessError(
      error.status,
      error.status === 401 ? "Sign in to access the clinical research workspace." : "Clinical access is unavailable for this account."
    );
  });
  if (user.isAdmin) {
    return {
      user,
      status: "verified" as const,
      applicantType: "doctor" as const,
      accessMode: "independent_research" as const,
    };
  }

  const snapshot = await getAdminDb().collection("users").doc(user.uid).get();
  const data = snapshot.data() ?? {};
  const verification = data.credentialVerification;
  const credentialStatus =
    verification && typeof verification.status === "string"
      ? verification.status
      : "not_submitted";
  const authorization = data.researchAuthorization;
  const authorizationExpiry =
    authorization?.validUntil && typeof authorization.validUntil === "string"
      ? Date.parse(authorization.validUntil)
      : Number.NaN;
  const researchApproved =
    authorization?.status === "approved" &&
    Number.isFinite(authorizationExpiry) &&
    authorizationExpiry > Date.now();
  const status =
    credentialStatus !== "verified"
      ? credentialStatus
      : researchApproved
        ? "verified"
        : authorization?.status === "approved"
          ? "research_authorization_expired"
          : "research_authorization_required";
  const applicantType =
    verification?.applicantType === "doctor" || verification?.applicantType === "intern"
      ? verification.applicantType
      : null;

  return {
    user,
    status,
    credentialStatus,
    researchAuthorization: authorization?.status ?? "not_submitted",
    applicantType,
    accessMode:
      applicantType === "intern"
        ? ("supervised_research" as const)
        : ("independent_research" as const),
  };
}

export async function requireVerifiedClinician(
  request: NextRequest
): Promise<VerifiedClinician> {
  const access = await getClinicalAccess(request);
  if (access.status !== "verified" || !access.applicantType) {
    throw new ClinicalAccessError(
      403,
      "Verified professional credentials are required for the diagnostic research workspace."
    );
  }
  return {
    uid: access.user.uid,
    email: access.user.email,
    name: access.user.name,
    applicantType: access.applicantType,
    accessMode: access.accessMode,
    isAdmin: access.user.isAdmin,
  };
}
