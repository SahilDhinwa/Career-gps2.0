import "server-only";

import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";
import { AYURVEDA_BASICS_EVENTS, AYURVEDA_BASICS_ID, DINACHARYA_CAMPAIGN_DIMENSION, type AyurvedaBasicsFunnel, type AyurvedaBasicsMetric } from "./ayurveda-basics";
import type { ProductEventName } from "./events";

export const ANALYTICS_COLLECTIONS = {
  visitors: "visitors",
  statistics: "analytics_stats",
  daily: "analytics_daily",
  sessions: "analytics_sessions",
  rateLimits: "analytics_rate_limits",
  migrationAudit: "analytics_migration_logs",
} as const;

export const ANALYTICS_SUMMARY_ID = "global";

export const ANALYTICS_CONFIG = {
  schemaVersion: 1,
  recentVisitorsLimit: 100,
  visitorCookieName: "atreya_visitor_id",
  visitorCookieMaxAge: 60 * 60 * 24 * 365,
  sessionRetentionMs: 7 * 24 * 60 * 60 * 1000,
  rateLimitWindowMs: 60 * 1000,
  rateLimitMaxRequests: 30,
  maxNameLength: 80,
  maxPayloadBytes: 2048,
  migrationBatchSize: 250,
  writeBatchSize: 400,
  migrationSettleMs: 1500,
  migrationLockTimeoutMs: 10 * 60 * 1000,
  maxUniqueIpSampleSize: 50000,
} as const;

export type TrackEvent =
  | "visit"
  | "profile";

export interface AnalyticsSummary {
  schemaVersion: number;
  totalVisits: number;
  uniqueVisitors: number;
  migrationComplete: boolean;
  dailyRollupsEnabled?: boolean;
  trackingPaused?: boolean;
  migrationInProgress?: boolean;
  undatedDocuments?: number;
  undatedVisits?: number;
  migratedBy?: string;
}

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function getAnalyticsDb() {
  return getAdminDb();
}

export function getProductEventDailyRef(date: string, name: ProductEventName, dimension: string) {
  const key = createHash("sha256").update(dimension).digest("hex").slice(0, 20);
  return getAnalyticsDb().collection("product_event_daily").doc(`${date}:${name}:${key}`);
}

export async function getAyurvedaBasicsFunnel(days: number): Promise<AyurvedaBasicsFunnel> {
  const metrics = Object.entries(AYURVEDA_BASICS_EVENTS) as [AyurvedaBasicsMetric, ProductEventName][];
  const today = Date.now();
  const requests = Array.from({ length: days }, (_, index) => {
    const date = new Date(today - index * 86_400_000).toISOString().slice(0, 10);
    return metrics.flatMap(([metric, event]) => [
      { metric, tagged: false, ref: getProductEventDailyRef(date, event, AYURVEDA_BASICS_ID) },
      { metric, tagged: true, ref: getProductEventDailyRef(date, event, DINACHARYA_CAMPAIGN_DIMENSION) },
    ]);
  }).flat();
  const snapshots = await getAnalyticsDb().getAll(...requests.map(({ ref }) => ref));
  const counts = { starts: 0, completions: 0, signups: 0, interest: 0 };
  const totals = { days, ...counts, campaign: counts };
  snapshots.forEach((snapshot, index) => {
    const { metric, tagged } = requests[index];
    (tagged ? totals.campaign : totals)[metric] += normalizeVisitCount(snapshot.get("count"));
  });
  return totals;
}

export function getAnalyticsSummaryRef() {
  return getAnalyticsDb()
    .collection(ANALYTICS_COLLECTIONS.statistics)
    .doc(ANALYTICS_SUMMARY_ID);
}

export function getAnalyticsDateKey(
  date: Date = new Date()
): string {
  return date.toISOString().slice(0, 10);
}

export function isValidAnalyticsDateKey(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    DATE_KEY_PATTERN.test(value)
  );
}

export function getAnalyticsDailyRef(dateKey: string) {
  if (!isValidAnalyticsDateKey(dateKey)) {
    throw new Error("Invalid analytics date key.");
  }

  return getAnalyticsDb()
    .collection(ANALYTICS_COLLECTIONS.daily)
    .doc(dateKey);
}

export function getMigrationAuditCollection() {
  return getAnalyticsDb().collection(
    ANALYTICS_COLLECTIONS.migrationAudit
  );
}

export function isValidAnalyticsId(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  );
}

export function getVisitorRef(visitorId: string) {
  if (!isValidAnalyticsId(visitorId)) {
    throw new Error("Invalid visitor identifier.");
  }

  return getAnalyticsDb()
    .collection(ANALYTICS_COLLECTIONS.visitors)
    .doc(visitorId);
}

export function getAnalyticsSessionRef(
  visitorId: string,
  sessionId: string
) {
  if (
    !isValidAnalyticsId(visitorId) ||
    !isValidAnalyticsId(sessionId)
  ) {
    throw new Error("Invalid analytics session.");
  }

  const documentId = createHash("sha256")
    .update(`${visitorId}:${sessionId}`)
    .digest("hex");

  return getAnalyticsDb()
    .collection(ANALYTICS_COLLECTIONS.sessions)
    .doc(documentId);
}

export function normalizeVisitorName(
  value: unknown
): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .slice(0, ANALYTICS_CONFIG.maxNameLength);
}

export function normalizeVisitCount(
  value: unknown,
  fallback = 0
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  return Math.min(
    Number.MAX_SAFE_INTEGER,
    Math.max(0, Math.floor(value))
  );
}

export function serverTimestamp() {
  return FieldValue.serverTimestamp();
}
