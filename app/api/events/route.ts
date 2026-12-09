import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { isProductEvent } from "../../../lib/analytics/events";
import { DINACHARYA_CAMPAIGN_DIMENSION } from "../../../lib/analytics/ayurveda-basics";
import { getAnalyticsDb, getProductEventDailyRef } from "../../../lib/analytics/server";
import { BodyLimitError, readBoundedJson } from "../../../lib/http/bounded-body";
import { consumeRateLimit, trustedClientSignal } from "../../../lib/http/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ accepted: false }, { status: 403, headers: HEADERS });
  }

  let body: unknown;
  try {
    body = await readBoundedJson(request, 2_048);
  } catch (error) {
    return NextResponse.json(
      { accepted: false },
      { status: error instanceof BodyLimitError ? 413 : 400, headers: HEADERS },
    );
  }
  if (!isProductEvent(body)) {
    return NextResponse.json({ accepted: false }, { status: 400, headers: HEADERS });
  }

  const rate = await consumeRateLimit({
    namespace: "product-events",
    identifier: trustedClientSignal(request),
    limit: 120,
    windowSeconds: 60,
  });
  if (!rate.allowed) {
    return NextResponse.json({ accepted: false }, { status: 429, headers: { ...HEADERS, "Retry-After": String(rate.retryAfterSeconds) } });
  }

  const date = new Date().toISOString().slice(0, 10);
  const dimension = body.planId || body.contentId || body.route || "all";
  const aggregate = getProductEventDailyRef(date, body.name, dimension);
  const increment = {
    date,
    event: body.name,
    route: body.route ?? null,
    contentId: body.contentId ?? null,
    planId: body.planId ?? null,
    count: FieldValue.increment(1),
    value: FieldValue.increment(body.value ?? 0),
    updatedAt: FieldValue.serverTimestamp(),
    expiresAt: Timestamp.fromMillis(Date.now() + 400 * 24 * 60 * 60 * 1000),
  };
  if (body.campaign) {
    const tagged = getProductEventDailyRef(date, body.name, DINACHARYA_CAMPAIGN_DIMENSION);
    await getAnalyticsDb().batch()
      .set(aggregate, increment, { merge: true })
      .set(tagged, { ...increment, campaign: body.campaign }, { merge: true })
      .commit();
  } else {
    await aggregate.set(increment, { merge: true });
  }

  return NextResponse.json({ accepted: true }, { status: 202, headers: HEADERS });
}
