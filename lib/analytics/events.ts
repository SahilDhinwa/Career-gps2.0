export const PRODUCT_EVENTS = [
  "page_view",
  "search",
  "content_open",
  "quiz_start",
  "quiz_complete",
  "paywall_view",
  "pricing_view",
  "plan_select",
  "auth_start",
  "auth_complete",
  "signup_complete",
  "checkout_start",
  "checkout_success",
  "checkout_failure",
  "renewal_view",
  "renewal_click",
  "renewal_success",
] as const;

export type ProductEventName = (typeof PRODUCT_EVENTS)[number];

export interface ProductEvent {
  name: ProductEventName;
  route?: string;
  contentId?: string;
  planId?: "monthly" | "semester" | "annual";
  value?: number;
}

export function isProductEvent(value: unknown): value is ProductEvent {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const event = value as Record<string, unknown>;
  if (typeof event.name !== "string" || !PRODUCT_EVENTS.includes(event.name as ProductEventName)) return false;
  const allowed = new Set(["name", "route", "contentId", "planId", "value"]);
  if (Object.keys(event).some((key) => !allowed.has(key))) return false;
  if (event.route !== undefined && (typeof event.route !== "string" || !event.route.startsWith("/") || event.route.length > 240)) return false;
  if (event.contentId !== undefined && (typeof event.contentId !== "string" || !/^[a-z0-9:_-]{1,120}$/i.test(event.contentId))) return false;
  if (event.planId !== undefined && !["monthly", "semester", "annual"].includes(String(event.planId))) return false;
  return event.value === undefined || (typeof event.value === "number" && Number.isFinite(event.value) && event.value >= 0);
}
