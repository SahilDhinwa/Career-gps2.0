export const ASK_ATREYA_PATH = "/ask-atreya";
export const ASK_ATREYA_QUESTION_LIMIT = 400;

export type GuideMode = "student" | "explorer";
export type GuideLanguage = "en" | "hi";

export type GuideCitation = {
  title: string;
  href: string;
};

export type GuideSection = {
  topic: string;
  title: string;
  summary: string;
  points: readonly string[];
  sources: readonly GuideCitation[];
};

export type GuideReply = {
  kind: "answer";
  origin: "study-library" | "ai-summary";
  sections: readonly GuideSection[];
} | {
  kind: "outside-library" | "medical" | "urgent";
  message: string;
  resources: readonly GuideCitation[];
};
