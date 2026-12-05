export const ACCOUNT_AUDIENCES = [
  {
    id: "doctor",
    title: "Doctor",
    shortTitle: "Doctor",
    description:
      "Apply for verified access to the supervised diagnostic research workspace.",
  },
  {
    id: "intern",
    title: "Medical intern",
    shortTitle: "Medical intern",
    description:
      "Apply for supervised research access using provisional registration and institution details.",
  },
  {
    id: "exam",
    title: "BAMS & AIAPGET learners",
    shortTitle: "Exam learner",
    description:
      "Curriculum-mapped study, revision, MCQs and entrance-exam preparation.",
  },
  {
    id: "explorer",
    title: "Ayurveda explorers",
    shortTitle: "Ayurveda explorer",
    description:
      "Safe, evidence-aware learning for global learners and wellness explorers.",
  },
] as const;

export type AccountAudience =
  (typeof ACCOUNT_AUDIENCES)[number]["id"];

export type ClinicalAccountAudience = Extract<
  AccountAudience,
  "doctor" | "intern"
>;

export function isAccountAudience(
  value: unknown
): value is AccountAudience {
  return ACCOUNT_AUDIENCES.some(
    (audience) => audience.id === value
  );
}

export function isClinicalAccountAudience(
  value: unknown
): value is ClinicalAccountAudience {
  return value === "doctor" || value === "intern";
}

