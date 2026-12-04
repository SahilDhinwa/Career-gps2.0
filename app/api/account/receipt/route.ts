import { NextRequest, NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { requireAuthenticatedUser, PaymentAuthError } from "../../../../lib/auth/payment-user";
import { getAdminDb } from "../../../../lib/firebase-admin";
import { PAYMENT_ORDERS_COLLECTION } from "../../../../lib/payments/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const snapshot = await getAdminDb().collection(PAYMENT_ORDERS_COLLECTION)
      .where("uid", "==", user.uid).limit(25).get();
    const paid = snapshot.docs
      .map((doc): Record<string, unknown> & { id: string } => ({ id: doc.id, ...doc.data() }))
      .filter((order) => order.status === "paid")
      .sort((a, b) => {
        const aTime = a.paidAt instanceof Timestamp ? a.paidAt.toMillis() : 0;
        const bTime = b.paidAt instanceof Timestamp ? b.paidAt.toMillis() : 0;
        return bTime - aTime;
      })[0];
    if (!paid) return NextResponse.json({ error: "No paid order found." }, { status: 404 });
    return NextResponse.json({
      receipt: {
        orderId: paid.id,
        planName: typeof paid.planName === "string" ? paid.planName : "ATREYA Med Pro Pass",
        amountPaise: Number(paid.amountPaise || 0),
        currency: paid.currency === "INR" ? "INR" : "INR",
        paidAt: paid.paidAt instanceof Timestamp ? paid.paidAt.toDate().toISOString() : null,
        expiresAt: paid.premiumExpiresAt instanceof Timestamp ? paid.premiumExpiresAt.toDate().toISOString() : null,
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof PaymentAuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Receipt lookup failed:", error);
    return NextResponse.json({ error: "Unable to load receipt." }, { status: 500 });
  }
}
