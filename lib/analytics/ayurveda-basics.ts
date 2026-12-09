export const AYURVEDA_BASICS_PATH = "/atreya/ayurveda-basics";
export const AYURVEDA_BASICS_ID = "ayurveda-basics";
export const DINACHARYA_COURSE_CAMPAIGN = "dinacharya-intl";
export const LESSON_CAMPAIGN_PARAM = "campaign";
export const DINACHARYA_CAMPAIGN_PATH = `${AYURVEDA_BASICS_PATH}?${LESSON_CAMPAIGN_PARAM}=${DINACHARYA_COURSE_CAMPAIGN}`;
export const DINACHARYA_CAMPAIGN_DIMENSION = `${AYURVEDA_BASICS_ID}:${DINACHARYA_COURSE_CAMPAIGN}`;

export const AYURVEDA_BASICS_EVENTS = {
  starts: "content_open",
  completions: "quiz_complete",
  signups: "signup_complete",
  interest: "course_interest",
} as const;

export type AyurvedaBasicsMetric = keyof typeof AYURVEDA_BASICS_EVENTS;
export type AyurvedaBasicsCampaign = typeof DINACHARYA_COURSE_CAMPAIGN;
export type AyurvedaBasicsFunnel = { days: number; campaign: Record<AyurvedaBasicsMetric, number> } & Record<AyurvedaBasicsMetric, number>;

export function parseLessonCampaign(value: unknown): AyurvedaBasicsCampaign | undefined {
  return value === DINACHARYA_COURSE_CAMPAIGN ? value : undefined;
}
