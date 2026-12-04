import { NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { requireAdmin, AdminAuthError } from "../../../../lib/auth/admin";
import { getAdminDb } from "../../../../lib/firebase-admin";
import { PAYMENT_ORDERS_COLLECTION } from "../../../../lib/payments/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await requireAdmin();
    const db = getAdminDb();
    const snapshot = await db.collection(PAYMENT_ORDERS_COLLECTION)
      .orderBy("updatedAt", "desc").limit(200).get();
    const orders = snapshot.docs.map((document): Record<string, unknown> & { id: string } => ({ id: document.id, ...document.data() }));
    const states = ["created", "paid", "failed", "refunded", "partially_refunded", "disputed"];
    const counts = Object.fromEntries(states.map((state) => [state, orders.filter((order) => order.status === state).length]));
    const capturedPaise = orders.filter((order) => order.status === "paid")
      .reduce((sum, order) => sum + Number(order.amountPaise || 0), 0);
    const bounded = orders.slice(0, 50);
    const latestOrderByUser = new Map<string, string>();
    for (const order of orders) {
      if (typeof order.uid === "string" && !latestOrderByUser.has(order.uid)) latestOrderByUser.set(order.uid, order.id);
    }
    const userIds = Array.from(new Set(bounded.map((order) => order.uid).filter((uid): uid is string => typeof uid === "string")));
    const entitlementSnapshots = userIds.length
      ? await db.getAll(...userIds.map((uid) => db.collection("entitlements").doc(uid)))
      : [];
    const entitlements = new Map(entitlementSnapshots.map((document) => [document.id, document.data()]));
    const recent = bounded.map((order) => {
      const status = typeof order.status === "string" ? order.status : "unknown";
      const uid = typeof order.uid === "string" ? order.uid : null;
      const entitlement = uid ? entitlements.get(uid) : undefined;
      const isLatest = uid ? latestOrderByUser.get(uid) === order.id : false;
      const updatedMillis = order.updatedAt instanceof Timestamp ? order.updatedAt.toMillis() : 0;
      let reviewReason: string | null = null;
      if (status === "created" && (!updatedMillis || Date.now() - updatedMillis > 15 * 60_000)) reviewReason = "stale checkout";
      else if (["partially_refunded", "disputed"].includes(status)) reviewReason = "provider reconciliation required";
      else if (isLatest && status === "paid" && entitlement?.lastOrderId !== order.id) reviewReason = "paid order missing matching entitlement";
      else if (isLatest && ["refunded", "disputed"].includes(status) && entitlement?.status === "active" && entitlement?.lastOrderId === order.id) reviewReason = "terminal order still grants access";
      return {
        orderId: order.id,
        status,
        planId: typeof order.planId === "string" ? order.planId : null,
        amountPaise: Number(order.amountPaise || 0),
        updatedAt: updatedMillis ? new Date(updatedMillis).toISOString() : null,
        needsReview: reviewReason !== null,
        reviewReason,
      };
    });
    const reviewCount = recent.filter((order) => order.needsReview).length;
    await db.collection("admin_audit_logs").add({
      actorUid: admin.uid,
      operation: "finance_dashboard_view",
      reviewedOrders: recent.length,
      flaggedOrders: reviewCount,
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ generatedAt: new Date().toISOString(), counts, capturedPaise, reviewCount, recent }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof AdminAuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Finance dashboard failed:", error);
    return NextResponse.json({ error: "Unable to load finance operations." }, { status: 500 });
  }
}
