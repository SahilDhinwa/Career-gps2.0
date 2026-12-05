/**
 * Canonical Firestore collection names and ownership rules.
 *
 * Keep this module runtime-neutral so rules tests, server code and migration
 * scripts can share the same vocabulary. Authorization decisions still belong
 * to server-only modules.
 */
export const COLLECTIONS = {
  users: "users",
  entitlements: "entitlements",
  paymentOrders: "payment_orders",
  paymentEvents: "payment_events",
  adminAuditLogs: "admin_audit_logs",
  clinicalCases: "clinical_cases",
  clinicalCredentialReviews: "clinical_credential_reviews",
  progress: "progress",
} as const;

export const PROFILE_CLIENT_FIELDS = [
  "uid",
  "email",
  "displayName",
  "photoURL",
  "createdAt",
  "updatedAt",
] as const;

export const SERVER_ONLY_PROFILE_FIELDS = [
  "role",
  "isPremium",
  "premiumPlanId",
  "premiumPlanName",
  "premiumExpiresAt",
  "lastOrderId",
  "lastPaymentId",
] as const;

export type EntitlementStatus =
  | "active"
  | "revoked"
  | "refunded"
  | "disputed";

export type EntitlementGrantSource =
  | "razorpay"
  | "admin"
  | "migration";

export const DATA_SCHEMA_VERSION = 1;
