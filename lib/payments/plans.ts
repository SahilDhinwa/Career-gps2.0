export type PaidPlanId = "monthly" | "semester" | "annual";

export interface PaidPlanConfig {
  id: PaidPlanId;
  featureSetId: "pro";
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

export const PRO_FEATURES = [
  "Full curriculum-mapped handwritten notebook chapters",
  "Solved university PYQ sets & explanations",
  "Unlimited subject & Samhita MCQ practice drills",
  "Full Clinical Diagnosis Hub reference tables",
] as const;

export const PAID_PLANS: Record<PaidPlanId, PaidPlanConfig> = {
  monthly: {
    id: "monthly",
    featureSetId: "pro",
    name: "ATREYA Med Pro — 30 Days",
    tagline: "Complete Pro access for a focused 30-day study sprint",
    priceInr: 199,
    amountPaise: 19900,
    durationDays: 30,
    billingLabel: "30 Days Access",
    perMonthNote: "One-time payment · No auto-debit",
    description: "ATREYA Med Pro (30-Day Digital Pass)",
    features: PRO_FEATURES,
  },
  semester: {
    id: "semester",
    featureSetId: "pro",
    name: "ATREYA Med Pro — 180 Days",
    badge: "6-MONTH VALUE",
    tagline: "The same complete Pro access for a full exam cycle",
    priceInr: 499,
    amountPaise: 49900,
    durationDays: 180,
    billingLabel: "180 Days (6 Months)",
    perMonthNote: "Effective ₹83/month · Save 58%",
    description: "ATREYA Med Pro (180-Day Digital Pass)",
    highlighted: true,
    features: PRO_FEATURES,
  },
  annual: {
    id: "annual",
    featureSetId: "pro",
    name: "ATREYA Med Pro — 365 Days",
    badge: "LOWEST MONTHLY COST",
    tagline: "The same complete Pro access for uninterrupted year-round study",
    priceInr: 899,
    amountPaise: 89900,
    durationDays: 365,
    billingLabel: "365 Days (1 Year)",
    perMonthNote: "Effective ₹75/month · Save 62% vs 12 monthly passes",
    description: "ATREYA Med Pro (365-Day Digital Pass)",
    features: PRO_FEATURES,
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
