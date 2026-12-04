import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "../../../../lib/firebase-admin";
import {
  PAYMENT_ORDERS_COLLECTION,
  activatePaidOrder,
  reconcileAdversePaymentEvent,
  recordFailedPayment,
  verifyWebhookSignature,
} from "../../../../lib/payments/razorpay";
import { BodyLimitError, readBoundedText } from "../../../../lib/http/bounded-body";
import { logServerEvent, requestId } from "../../../../lib/observability/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RazorpayEntity {
  id?: string;
  order_id?: string;
  payment_id?: string;
  amount?: number;
  amount_paid?: number;
  currency?: string;
  error_description?: string;
  reason_code?: string;
}

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: { entity?: RazorpayEntity };
    order?: { entity?: RazorpayEntity };
    refund?: { entity?: RazorpayEntity };
    dispute?: { entity?: RazorpayEntity };
  };
}

function eventDocumentId(request: NextRequest, rawBody: string): string {
  const providerId = request.headers.get("x-razorpay-event-id") || rawBody;
  return `rzp_${createHash("sha256").update(providerId).digest("hex")}`;
}

async function findOrderIdByPaymentId(paymentId: string): Promise<string | null> {
  if (!paymentId) return null;
  const snapshot = await getAdminDb()
    .collection(PAYMENT_ORDERS_COLLECTION)
    .where("paymentId", "==", paymentId)
    .limit(1)
    .get();
  return snapshot.empty ? null : snapshot.docs[0].id;
}

export async function POST(request: NextRequest) {
  const correlationId = requestId(request);
  try {
    const signature = request.headers.get("x-razorpay-signature");
    if (!signature) {
      return NextResponse.json({ error: "Missing webhook signature." }, { status: 400 });
    }

    const rawBody = await readBoundedText(request, 256_000);
    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const parsed = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = parsed.event || "unknown";
    const payment = parsed.payload?.payment?.entity;
    const order = parsed.payload?.order?.entity;
    const refund = parsed.payload?.refund?.entity;
    const dispute = parsed.payload?.dispute?.entity;
    const providerEventId = eventDocumentId(request, rawBody);
    const payloadSha256 = createHash("sha256").update(rawBody).digest("hex");

    if (event === "payment.captured" || event === "order.paid") {
      const orderId = payment?.order_id || order?.id;
      const paymentId = payment?.id || `order_${orderId}`;
      if (orderId) {
        await activatePaidOrder({
          orderId,
          paymentId,
          source: "webhook",
          capturedAmountPaise: payment?.amount ?? order?.amount_paid,
          capturedCurrency: payment?.currency || order?.currency,
          providerEventId,
          eventType: event,
          payloadSha256,
        });
      }
    } else if (event === "payment.failed" && payment?.order_id) {
      await recordFailedPayment({
        providerEventId,
        eventType: event,
        orderId: payment.order_id,
        paymentId: payment.id,
        reason: payment.error_description || "Payment failed.",
        payloadSha256,
      });
    } else if (event.startsWith("refund.") || event.startsWith("dispute.")) {
      const entity = refund || dispute;
      const paymentId = entity?.payment_id || payment?.id || "";
      const orderId = payment?.order_id || (await findOrderIdByPaymentId(paymentId));
      if (orderId) {
        const orderSnapshot = await getAdminDb()
          .collection(PAYMENT_ORDERS_COLLECTION)
          .doc(orderId)
          .get();
        const orderAmount = Number(orderSnapshot.data()?.amountPaise || 0);
        const refundAmount = Number(refund?.amount || 0);
        const action = event === "refund.failed"
          ? "refund_failed"
          : event.startsWith("dispute.")
          ? "dispute"
          : refundAmount > 0 && refundAmount < orderAmount
          ? "partial_refund"
          : "full_refund";

        await reconcileAdversePaymentEvent({
          providerEventId,
          eventType: event,
          orderId,
          paymentId,
          amountPaise: refundAmount || undefined,
          reason: entity?.reason_code || event,
          payloadSha256,
          action,
        });
      }
    }

    // Preserve every authenticated provider delivery, including unknown or
    // currently unactionable events, without retaining the raw payload.
    const observationRef = getAdminDb().collection("payment_events").doc(providerEventId);
    await getAdminDb().runTransaction(async (transaction) => {
      const existing = await transaction.get(observationRef);
      if (!existing.exists) {
        transaction.create(observationRef, {
          provider: "razorpay",
          eventType: event,
          orderId: payment?.order_id || order?.id || null,
          paymentId: payment?.id || refund?.payment_id || dispute?.payment_id || null,
          payloadSha256,
          outcome: "recorded_without_state_transition",
          receivedAt: FieldValue.serverTimestamp(),
        });
      }
    });

    logServerEvent("info", "payment.webhook_processed", { correlationId, event, providerEventId });
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    if (error instanceof BodyLimitError) {
      return NextResponse.json({ error: "Webhook payload too large." }, { status: 413 });
    }
    logServerEvent("error", "payment.webhook_failed", { correlationId, errorType: error instanceof Error ? error.name : "unknown" });
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
