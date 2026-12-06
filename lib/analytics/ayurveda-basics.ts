export const AYURVEDA_BASICS_PATH = "/atreya/ayurveda-basics";
export const AYURVEDA_BASICS_ID = "ayurveda-basics";

export const AYURVEDA_BASICS_EVENTS = {
  starts: "content_open",
  completions: "quiz_complete",
  signups: "signup_complete",
} as const;

export type AyurvedaBasicsMetric = keyof typeof AYURVEDA_BASICS_EVENTS;
