import { NextRequest, NextResponse } from "next/server";
import { ANALYTICS_CONFIG, getAnalyticsDb, getVisitorRef, isValidAnalyticsId } from "../../../../lib/analytics/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const visitorId = request.cookies.get(ANALYTICS_CONFIG.visitorCookieName)?.value;
  if (isValidAnalyticsId(visitorId)) {
    const database = getAnalyticsDb();
    const sessions = await database.collection("analytics_sessions")
      .where("visitorId", "==", visitorId).limit(100).get();
    const batch = database.batch();
    batch.delete(getVisitorRef(visitorId));
    sessions.docs.forEach((document) => batch.delete(document.ref));
    await batch.commit();
  }
  const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(ANALYTICS_CONFIG.visitorCookieName, "", {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0,
  });
  return response;
}
