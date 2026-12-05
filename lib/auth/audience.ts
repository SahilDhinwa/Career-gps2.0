export const ACCOUNT_AUDIENCES = [
  {
    id: "clinical",
    title: "Doctors & interns",
    shortTitle: "Clinical learner",
    description:
      "Clinical reasoning, evidence review and differential-diagnosis learning.",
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

export function isAccountAudience(
  value: unknown
): value is AccountAudience {
  return ACCOUNT_AUDIENCES.some(
    (audience) => audience.id === value
  );
}

