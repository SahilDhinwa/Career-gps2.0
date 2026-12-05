import type { ClinicalAccountAudience } from "../auth/audience";

export type MedicalSystem = "ayurveda" | "modern_medicine";
export type CredentialStatus = "pending" | "verified" | "rejected" | "suspended";

export interface ClinicalCredentialInput {
  applicantType: ClinicalAccountAudience;
  medicalSystem: MedicalSystem;
  qualification: string;
  registrationNumber: string;
  registeringCouncil: string;
  practiceState: string;
  institution: string;
  supervisorName?: string;
  supervisorRegistrationNumber?: string;
  expectedCompletion?: string;
}

export const MEDICAL_SYSTEMS = [
  { value: "ayurveda" as const, label: "Ayurveda / NCISM or State Board" },
  { value: "modern_medicine" as const, label: "Modern medicine / NMC or State Medical Council" },
];

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function parseClinicalCredential(
  value: unknown,
  expectedApplicant?: ClinicalAccountAudience
): ClinicalCredentialInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const applicantType = data.applicantType;
  const medicalSystem = data.medicalSystem;
  if (
    (applicantType !== "doctor" && applicantType !== "intern") ||
    (expectedApplicant && applicantType !== expectedApplicant) ||
    (medicalSystem !== "ayurveda" && medicalSystem !== "modern_medicine")
  ) {
    return null;
  }

  const credential: ClinicalCredentialInput = {
    applicantType,
    medicalSystem,
    qualification: clean(data.qualification, 100),
    registrationNumber: clean(data.registrationNumber, 80),
    registeringCouncil: clean(data.registeringCouncil, 120),
    practiceState: clean(data.practiceState, 80),
    institution: clean(data.institution, 160),
    supervisorName: clean(data.supervisorName, 100) || undefined,
    supervisorRegistrationNumber:
      clean(data.supervisorRegistrationNumber, 80) || undefined,
    expectedCompletion: clean(data.expectedCompletion, 10) || undefined,
  };

  if (
    credential.qualification.length < 2 ||
    credential.registrationNumber.length < 3 ||
    credential.registeringCouncil.length < 3 ||
    credential.practiceState.length < 2 ||
    credential.institution.length < 3
  ) {
    return null;
  }

  if (
    applicantType === "intern" &&
    (!credential.supervisorName ||
      !credential.supervisorRegistrationNumber ||
      !/^\d{4}-\d{2}-\d{2}$/.test(credential.expectedCompletion || ""))
  ) {
    return null;
  }

  return credential;
}

export function registryGuidance(system: MedicalSystem) {
  return system === "ayurveda"
    ? {
        authority: "NCISM / applicable State Board",
        url: "https://ncismindia.org/national-register-notifications.php",
      }
    : {
        authority: "NMC National Medical Register / State Medical Council",
        url: "https://nmr.nmc.org.in/",
      };
}
