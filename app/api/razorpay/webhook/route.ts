import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "../../../../lib/firebase-admin";
import {
  PAYMENT_ORDERS_COLLECTION,
  activatePaidOrder,
  verifyWebhookSignature,
} from "../../../../lib/payments/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        error_description?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount_paid?: number;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get("x-razorpay-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing webhook signature." },
        { status: 400 }
      );
    }

    const rawBody = await request.text();

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const parsed = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = parsed.event;
    const paymentEntity = parsed.payload?.payment?.entity;
    const orderEntity = parsed.payload?.order?.entity;

    if (event === "payment.captured" || event === "order.paid") {
      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const paymentId = paymentEntity?.id || `order_${orderId}`;
      const capturedAmount =
        typeof paymentEntity?.amount === "number"
          ? paymentEntity.amount
          : typeof orderEntity?.amount_paid === "number"
          ? orderEntity.amount_paid
          : undefined;

      if (orderId) {
        await activatePaidOrder({
          orderId,
          paymentId,
          source: "webhook",
          capturedAmountPaise: capturedAmount,
        });
      }
    } else if (event === "payment.failed") {
      const orderId = paymentEntity?.order_id;
      if (orderId) {
        const db = getAdminDb();
        const orderRef = db
          .collection(PAYMENT_ORDERS_COLLECTION)
          .doc(orderId);
        const snap = await orderRef.get();

        if (snap.exists && snap.data()?.status !== "paid") {
          await orderRef.update({
            status: "failed",
            lastError:
              paymentEntity?.error_description || "Payment failed.",
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
