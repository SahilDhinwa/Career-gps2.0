import { NextResponse } from "next/server";

import {
  FieldPath,
  Timestamp,
} from "firebase-admin/firestore";

import {
  AdminAuthError,
  requireAdmin,
} from "../../../../lib/auth/admin";

import {
  ANALYTICS_COLLECTIONS,
  ANALYTICS_CONFIG,
  getAnalyticsDb,
  getAnalyticsSummaryRef,
  normalizeVisitCount,
} from "../../../../lib/analytics/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAILY_HISTORY_LIMIT = 14;

const HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function toIsoTimestamp(value: unknown): string | null {
  if (value instanceof Timestamp) {
    const date = value.toDate();
    return Number.isFinite(date.getTime())
      ? date.toISOString()
      : null;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value);
    return Number.isFinite(parsed.getTime())
      ? parsed.toISOString()
      : null;
  }

  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    const parsed = new Date(value);
    return Number.isFinite(parsed.getTime())
      ? parsed.toISOString()
      : null;
  }

  return null;
}

export async function GET() {
  try {
    await requireAdmin();

    const database = getAnalyticsDb();

    // Run all three bounded reads in parallel (no full-collection scan).
    const [summarySnap, dailySnap, recentSnap] =
      await Promise.all([
        getAnalyticsSummaryRef().get(),
        database
          .collection(ANALYTICS_COLLECTIONS.daily)
          .orderBy(FieldPath.documentId(), "desc")
          .limit(DAILY_HISTORY_LIMIT)
          .get(),
        database
          .collection(ANALYTICS_COLLECTIONS.visitors)
          .orderBy("visitedAt", "desc")
          .limit(ANALYTICS_CONFIG.recentVisitorsLimit)
          .get(),
      ]);

    const summary = summarySnap.data();

    const isAggregatedReady =
      summary?.migrationComplete === true &&
      summary.schemaVersion ===
        ANALYTICS_CONFIG.schemaVersion;

    const recentUniqueIPs = new Set<string>();

    const recent = recentSnap.docs.map((document) => {
      const data = document.data();

      const visits = normalizeVisitCount(
        data.visits,
        1
      );

      const ip =
        typeof data.ip === "string" && data.ip.trim()
          ? data.ip.trim()
          : "Unknown IP";

      if (ip !== "Unknown IP" && ip !== "Unknown") {
        recentUniqueIPs.add(ip);
      }

      return {
        id: document.id,
        name:
          typeof data.name === "string" &&
          data.name.trim()
            ? data.name.trim()
            : "Unknown Visitor",
        ip,
        visits,
        time: toIsoTimestamp(data.visitedAt),
      };
    });

    const daily = dailySnap.docs.map((document) => {
      const data = document.data();

      return {
        date:
          typeof data.date === "string"
            ? data.date
            : document.id,
        totalVisits: normalizeVisitCount(
          data.totalVisits,
          0
        ),
        uniqueVisitors: normalizeVisitCount(
          data.uniqueVisitors,
          0
        ),
      };
    });

    const totalViews = isAggregatedReady
      ? normalizeVisitCount(summary.totalVisits, 0)
      : 0;

    const uniqueVisitors = isAggregatedReady
      ? normalizeVisitCount(summary.uniqueVisitors, 0)
      : 0;

    return NextResponse.json(
      {
        source: isAggregatedReady
          ? "aggregated"
          : "pending_migration",
        schemaVersion: ANALYTICS_CONFIG.schemaVersion,
        totalViews,
        uniqueVisitors,
        uniqueIPs: recentUniqueIPs.size,
        updatedAt: toIsoTimestamp(
          summary?.updatedAt ?? summary?.migratedAt
        ),
        daily,
        recent,
      },
      { headers: HEADERS }
    );
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json(
        { error: error.message },
        {
          status: error.status,
          headers: HEADERS,
        }
      );
    }

    console.error("Admin analytics failed:", error);

    return NextResponse.json(
      { error: "Unable to load analytics." },
      {
        status: 500,
        headers: HEADERS,
      }
    );
  }
}
