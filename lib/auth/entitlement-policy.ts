export type AccessSubject = "anonymous" | "free" | "active" | "expired" | "refunded" | "disputed" | "manual_unlimited" | "admin";

export function canAccessPro(subject: AccessSubject): boolean {
  return subject === "active" || subject === "manual_unlimited" || subject === "admin";
}

export function expectedProtectedStatus(subject: AccessSubject): 302 | 403 | 200 {
  if (subject === "anonymous") return 302;
  return canAccessPro(subject) ? 200 : 403;
}
