export type PaidPlanId = "monthly" | "semester" | "annual";

export interface PaidPlanConfig {
  id: PaidPlanId;
  name: string;
  badge?: string;
  tagline: string;
  priceInr: number;
  amountPaise: number;
  durationDays: number;
  billingLabel: string;
  perMonthNote: string;
  description: string;
  features: readonly string[];
  highlighted?: boolean;
}

export const PAID_PLANS: Record<PaidPlanId, PaidPlanConfig> = {
  monthly: {
    id: "monthly",
    name: "BAMS Scholar Pro — Monthly",
    tagline: "Focused 30-day exam sprint access",
    priceInr: 199,
    amountPaise: 19900,
    durationDays: 30,
    billingLabel: "30 Days Access",
    perMonthNote: "One-time payment · No auto-debit",
    description: "ATREYA Med BAMS Scholar Pro (30-Day Digital Pass)",
    features: [
      "Full NCISM-aligned handwritten notebook chapters",
      "Solved university PYQ sets & explanations",
      "Unlimited subject & Samhita MCQ practice drills",
      "Full Clinical Diagnosis Hub reference tables",
    ],
  },
  semester: {
    id: "semester",
    name: "BAMS Scholar Pro — Semester",
    badge: "MOST POPULAR",
    tagline: "Complete 6-month Prof exam preparation",
    priceInr: 499,
    amountPaise: 49900,
    durationDays: 180,
    billingLabel: "180 Days (6 Months)",
    perMonthNote: "Effective ₹83/month · Save 58%",
    description: "ATREYA Med BAMS Scholar Pro (6-Month Semester Pass)",
    highlighted: true,
    features: [
      "Everything in Monthly Scholar Pro",
      "Full 1st, 2nd & 3rd Prof notes & revision sheets",
      "High-yield Sanskrit Shloka & Viva memory charts",
      "Priority WhatsApp & email academic support",
    ],
  },
  annual: {
    id: "annual",
    name: "ATREYA Clinical & Scholar — Annual",
    badge: "BEST VALUE",
    tagline: "Year-round BAMS, AIAPGET & clinical mastery",
    priceInr: 899,
    amountPaise: 89900,
    durationDays: 365,
    billingLabel: "365 Days (1 Year)",
    perMonthNote: "Effective ₹75/month · Full-year coverage",
    description: "ATREYA Med Clinical & Scholar Annual Digital Pass",
    features: [
      "Everything in Semester Scholar Pro",
      "Full 12-month uninterrupted exam & clinical access",
      "Early access to new chapters & Diagnosis Hub clusters",
      "Complete 3D Dravyaguna & Ayurveda Global modules",
    ],
  },
};

export const PAID_PLAN_LIST: readonly PaidPlanConfig[] = [
  PAID_PLANS.monthly,
  PAID_PLANS.semester,
  PAID_PLANS.annual,
];

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(PAID_PLANS, value)
  );
}

export function getPaidPlan(planId: unknown): PaidPlanConfig | null {
  if (!isPaidPlanId(planId)) {
    return null;
  }

  return PAID_PLANS[planId];
}
