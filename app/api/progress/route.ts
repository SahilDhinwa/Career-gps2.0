import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireAuthenticatedUser, PaymentAuthError } from "../../../lib/auth/payment-user";
import { getAdminDb } from "../../../lib/firebase-admin";
import { BodyLimitError, readBoundedJson } from "../../../lib/http/bounded-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const snapshot = await getAdminDb().collection("users").doc(user.uid).collection("progress").limit(500).get();
    return NextResponse.json({ records: snapshot.docs.map((doc) => doc.data()) }, { headers });
  } catch (error) {
    if (error instanceof PaymentAuthError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
    return NextResponse.json({ error: "Unable to load progress." }, { status: 500, headers });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const body = await readBoundedJson(request, 2_048);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid progress." }, { status: 400, headers });
    const data = body as Record<string, unknown>;
    const itemId = String(data.itemId || "");
    const kind = String(data.kind || "");
    const score = data.score === undefined ? undefined : Number(data.score);
    if (!/^[a-z0-9:_-]{1,240}$/.test(itemId) || !["lesson", "quiz", "checklist"].includes(kind) || typeof data.completed !== "boolean" || (score !== undefined && (!Number.isFinite(score) || score < 0 || score > 100))) {
      return NextResponse.json({ error: "Invalid progress." }, { status: 400, headers });
    }
    await getAdminDb().collection("users").doc(user.uid).collection("progress").doc(itemId).set({
      itemId, kind, completed: data.completed, ...(score === undefined ? {} : { score }), schemaVersion: 1, updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return NextResponse.json({ success: true }, { headers });
  } catch (error) {
    if (error instanceof PaymentAuthError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
    if (error instanceof BodyLimitError) return NextResponse.json({ error: "Request too large." }, { status: 413, headers });
    return NextResponse.json({ error: "Unable to save progress." }, { status: 500, headers });
  }
}
