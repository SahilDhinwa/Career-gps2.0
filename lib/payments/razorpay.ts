import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";
import { getPaidPlan, type PaidPlanId } from "./plans";
import { COLLECTIONS, DATA_SCHEMA_VERSION } from "../data/ownership";
import { requireServerEnv } from "../env/server";
import { adverseEventRevokesAccess, extendedExpiry, paymentTransitionAllowed, type PaymentOrderStatus } from "./state-machine";

export const PAYMENT_ORDERS_COLLECTION = COLLECTIONS.paymentOrders;
export const PAYMENT_EVENTS_COLLECTION = COLLECTIONS.paymentEvents;

let cachedClient: Razorpay | null = null;

export function getRazorpayPublicKey(): string {
  const keyId =
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

  return keyId || requireServerEnv("NEXT_PUBLIC_RAZORPAY_KEY_ID");
}

export function getRazorpaySecret(): string {
  return requireServerEnv("RAZORPAY_KEY_SECRET");
}

export function getRazorpayClient(): Razorpay {
  if (cachedClient) {
    return cachedClient;
  }

  cachedClient = new Razorpay({
    key_id: getRazorpayPublicKey(),
    key_secret: getRazorpaySecret(),
  });

  return cachedClient;
}

function safeHexEqual(expectedHex: string, receivedHex: string): boolean {
  const expected = Buffer.from(expectedHex, "utf8");
  const received = Buffer.from(receivedHex.trim(), "utf8");

  if (expected.length !== received.length) {
    return false;
  }

  return timingSafeEqual(expected, received);
}

export function verifyCheckoutSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const expected = createHmac("sha256", getRazorpaySecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return safeHexEqual(expected, signature);
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const webhookSecret = requireServerEnv("RAZORPAY_WEBHOOK_SECRET");

  const expected = createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return safeHexEqual(expected, signature);
}

export interface ActivateOrderInput {
  orderId: string;
  paymentId: string;
  expectedUid?: string;
  source: "verify_api" | "webhook";
  capturedAmountPaise?: number;
  capturedCurrency?: string;
  providerEventId?: string;
  eventType?: string;
  payloadSha256?: string;
}

export interface ActivateOrderResult {
  alreadyProcessed: boolean;
  uid: string;
  planId: PaidPlanId;
  expiresAtIso: string;
}

export class PaymentStateError extends Error {
  constructor(
    public readonly code:
      | "ORDER_NOT_FOUND"
      | "ORDER_MALFORMED"
      | "ORDER_OWNERSHIP_MISMATCH"
      | "AMOUNT_MISMATCH"
      | "CURRENCY_MISMATCH"
      | "PAYMENT_NOT_CAPTURED"
      | "PAYMENT_ORDER_MISMATCH"
      | "INVALID_TRANSITION",
    message: string
  ) {
    super(message);
    this.name = "PaymentStateError";
  }
}

export interface VerifiedProviderPayment {
  paymentId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  status: string;
  captured: boolean;
}

export async function fetchVerifiedProviderPayment(
  paymentId: string,
  expectedOrderId: string
): Promise<VerifiedProviderPayment> {
  const payment = (await getRazorpayClient().payments.fetch(paymentId)) as {
    id?: string;
    order_id?: string;
    amount?: number | string;
    currency?: string;
    status?: string;
    captured?: boolean;
  };

  const amount =
    typeof payment.amount === "number"
      ? payment.amount
      : Number(payment.amount);
  const providerOrderId = payment.order_id ?? "";
  const status = payment.status ?? "unknown";

  if (!providerOrderId || providerOrderId !== expectedOrderId) {
    throw new PaymentStateError(
      "PAYMENT_ORDER_MISMATCH",
      "Payment does not belong to the expected order."
    );
  }
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new PaymentStateError("AMOUNT_MISMATCH", "Provider returned an invalid amount.");
  }
  if (payment.captured !== true || status !== "captured") {
    throw new PaymentStateError(
      "PAYMENT_NOT_CAPTURED",
      "Payment is authentic but has not been captured yet."
    );
  }

  return {
    paymentId: payment.id ?? paymentId,
    orderId: providerOrderId,
    amountPaise: amount,
    currency: (payment.currency ?? "").toUpperCase(),
    status,
    captured: true,
  };
}

/**
 * Atomically marks a Razorpay order as paid and grants/extends user premium
 * access inside Firestore. Safe to call from both client verify and webhook.
 */
export async function activatePaidOrder(
  input: ActivateOrderInput
): Promise<ActivateOrderResult> {
  const db = getAdminDb();
  const orderRef = db
    .collection(PAYMENT_ORDERS_COLLECTION)
    .doc(input.orderId);

  return db.runTransaction(async (transaction) => {
    const eventRef = input.providerEventId
      ? db.collection(PAYMENT_EVENTS_COLLECTION).doc(input.providerEventId)
      : null;
    const orderSnap = await transaction.get(orderRef);

    if (!orderSnap.exists) {
      throw new PaymentStateError("ORDER_NOT_FOUND", "Order record not found.");
    }

    const orderData = orderSnap.data() as Record<string, unknown>;
    const orderUid =
      typeof orderData.uid === "string" ? orderData.uid : "";
    const plan = getPaidPlan(orderData.planId);

    if (!orderUid || !plan) {
      throw new PaymentStateError("ORDER_MALFORMED", "Order record is malformed.");
    }

    if (input.expectedUid && orderUid !== input.expectedUid) {
      throw new PaymentStateError(
        "ORDER_OWNERSHIP_MISMATCH",
        "Order does not belong to this account."
      );
    }

    const canonicalEntitlementRef = db
      .collection(COLLECTIONS.entitlements)
      .doc(orderUid);
    const [entitlementSnap, eventSnap] = await Promise.all([
      transaction.get(canonicalEntitlementRef),
      eventRef ? transaction.get(eventRef) : Promise.resolve(null),
    ]);

    if (eventSnap?.exists) {
      const existingExpiry =
        orderData.premiumExpiresAt instanceof Timestamp
          ? orderData.premiumExpiresAt.toDate().toISOString()
          : new Date(0).toISOString();
      return {
        alreadyProcessed: true,
        uid: orderUid,
        planId: plan.id,
        expiresAtIso: existingExpiry,
      };
    }

    const orderAmount =
      typeof orderData.amountPaise === "number"
        ? orderData.amountPaise
        : plan.amountPaise;

    if (
      typeof input.capturedAmountPaise === "number" &&
      input.capturedAmountPaise !== orderAmount
    ) {
      throw new PaymentStateError(
        "AMOUNT_MISMATCH",
        "Captured payment amount does not match order."
      );
    }

    const orderCurrency =
      typeof orderData.currency === "string"
        ? orderData.currency.toUpperCase()
        : "INR";
    if (
      input.capturedCurrency &&
      input.capturedCurrency.toUpperCase() !== orderCurrency
    ) {
      throw new PaymentStateError(
        "CURRENCY_MISMATCH",
        "Captured payment currency does not match order."
      );
    }

    // Idempotency guard: never double-extend if verify + webhook both arrive.
    if (orderData.status === "paid") {
      if (eventRef) {
        transaction.create(eventRef, {
          schemaVersion: DATA_SCHEMA_VERSION,
          provider: "razorpay",
          eventType: input.eventType || "payment.verified",
          orderId: input.orderId,
          paymentId: input.paymentId,
          payloadSha256: input.payloadSha256 || null,
          outcome: "already_paid",
          receivedAt: FieldValue.serverTimestamp(),
        });
      }
      const existingExpiry =
        orderData.premiumExpiresAt instanceof Timestamp
          ? orderData.premiumExpiresAt.toDate().toISOString()
          : new Date().toISOString();

      return {
        alreadyProcessed: true,
        uid: orderUid,
        planId: plan.id,
        expiresAtIso: existingExpiry,
      };
    }
    const currentStatus = String(orderData.status || "created") as PaymentOrderStatus;
    if (!paymentTransitionAllowed(currentStatus, "paid")) {
      throw new PaymentStateError("INVALID_TRANSITION", `Order cannot transition from ${currentStatus} to paid.`);
    }

    const entitlementData = entitlementSnap.data() as
      | Record<string, unknown>
      | undefined;

    const nowMs = Date.now();
    const existingExpiryMs =
      entitlementData?.expiresAt instanceof Timestamp
        ? entitlementData.expiresAt.toMillis()
        : 0;

    // If renewing before current pass expires, stack duration onto current expiry.
    const newExpiryMs = extendedExpiry(nowMs, existingExpiryMs, plan.durationDays);
    const newExpiryTimestamp = Timestamp.fromMillis(newExpiryMs);
    const serverNow = FieldValue.serverTimestamp();

    transaction.update(orderRef, {
      status: "paid",
      paymentId: input.paymentId,
      verifiedVia: input.source,
      premiumExpiresAt: newExpiryTimestamp,
      paidAt: serverNow,
      updatedAt: serverNow,
    });

    transaction.set(
      canonicalEntitlementRef,
      {
        uid: orderUid,
        schemaVersion: DATA_SCHEMA_VERSION,
        status: "active",
        featureSetId: plan.featureSetId,
        planId: plan.id,
        planName: plan.name,
        expiresAt: newExpiryTimestamp,
        grantSource: "razorpay",
        lastOrderId: input.orderId,
        lastPaymentId: input.paymentId,
        updatedAt: serverNow,
      },
      { merge: true }
    );

    if (eventRef) {
      transaction.create(eventRef, {
        schemaVersion: DATA_SCHEMA_VERSION,
        provider: "razorpay",
        eventType: input.eventType || "payment.verified",
        orderId: input.orderId,
        paymentId: input.paymentId,
        payloadSha256: input.payloadSha256 || null,
        outcome: orderData.status === "failed" ? "paid_after_failed" : "activated",
        receivedAt: serverNow,
      });
    }

    return {
      alreadyProcessed: false,
      uid: orderUid,
      planId: plan.id,
      expiresAtIso: new Date(newExpiryMs).toISOString(),
    };
  });
}

interface ProviderEventInput {
  providerEventId: string;
  eventType: string;
  orderId: string;
  paymentId?: string;
  amountPaise?: number;
  reason?: string;
  payloadSha256: string;
}

export async function recordFailedPayment(
  input: ProviderEventInput
): Promise<"failed" | "ignored_paid" | "duplicate" | "missing"> {
  const db = getAdminDb();
  const orderRef = db.collection(PAYMENT_ORDERS_COLLECTION).doc(input.orderId);
  const eventRef = db.collection(PAYMENT_EVENTS_COLLECTION).doc(input.providerEventId);

  return db.runTransaction(async (transaction) => {
    const [orderSnap, eventSnap] = await Promise.all([
      transaction.get(orderRef),
      transaction.get(eventRef),
    ]);
    if (eventSnap.exists) return "duplicate";

    const now = FieldValue.serverTimestamp();
    if (!orderSnap.exists) {
      transaction.create(eventRef, {
        schemaVersion: DATA_SCHEMA_VERSION,
        provider: "razorpay",
        eventType: input.eventType,
        orderId: input.orderId,
        paymentId: input.paymentId || null,
        payloadSha256: input.payloadSha256,
        outcome: "order_missing",
        receivedAt: now,
      });
      return "missing";
    }

    const currentStatus = String(orderSnap.data()?.status || "created") as PaymentOrderStatus;
    const paid = currentStatus === "paid";
    const canFail = paymentTransitionAllowed(currentStatus, "failed");
    transaction.create(eventRef, {
      schemaVersion: DATA_SCHEMA_VERSION,
      provider: "razorpay",
      eventType: input.eventType,
      orderId: input.orderId,
      paymentId: input.paymentId || null,
      payloadSha256: input.payloadSha256,
      outcome: paid ? "ignored_paid_order" : canFail ? "marked_failed" : "ignored_terminal_order",
      receivedAt: now,
    });
    if (canFail) {
      transaction.update(orderRef, {
        status: "failed",
        lastError: input.reason || "Payment failed.",
        updatedAt: now,
      });
    }
    return paid || !canFail ? "ignored_paid" : "failed";
  });
}

export async function reconcileAdversePaymentEvent(
  input: ProviderEventInput & {
    action: "full_refund" | "partial_refund" | "dispute" | "refund_failed";
  }
): Promise<"reconciled" | "duplicate" | "missing"> {
  const db = getAdminDb();
  const orderRef = db.collection(PAYMENT_ORDERS_COLLECTION).doc(input.orderId);
  const eventRef = db.collection(PAYMENT_EVENTS_COLLECTION).doc(input.providerEventId);

  return db.runTransaction(async (transaction) => {
    const orderSnap = await transaction.get(orderRef);
    const eventSnap = await transaction.get(eventRef);
    if (eventSnap.exists) return "duplicate";

    const order = orderSnap.data() as Record<string, unknown> | undefined;
    const uid = typeof order?.uid === "string" ? order.uid : "";
    const entitlementRef = uid
      ? db.collection(COLLECTIONS.entitlements).doc(uid)
      : null;
    const entitlementSnap = entitlementRef
      ? await transaction.get(entitlementRef)
      : null;
    const now = FieldValue.serverTimestamp();

    if (!orderSnap.exists || !uid) {
      transaction.create(eventRef, {
        schemaVersion: DATA_SCHEMA_VERSION,
        provider: "razorpay",
        eventType: input.eventType,
        orderId: input.orderId,
        paymentId: input.paymentId || null,
        payloadSha256: input.payloadSha256,
        outcome: "order_missing",
        receivedAt: now,
      });
      return "missing";
    }

    const revoke = adverseEventRevokesAccess(input.action);
    const orderStatus =
      input.action === "full_refund"
        ? "refunded"
        : input.action === "partial_refund"
        ? "partially_refunded"
        : input.action === "dispute"
        ? "disputed"
        : String(order?.status || "created");

    transaction.create(eventRef, {
      schemaVersion: DATA_SCHEMA_VERSION,
      provider: "razorpay",
      eventType: input.eventType,
      orderId: input.orderId,
      paymentId: input.paymentId || null,
      amountPaise: input.amountPaise ?? null,
      reason: input.reason || null,
      payloadSha256: input.payloadSha256,
      outcome: revoke ? "access_revoked" : "recorded_for_review",
      receivedAt: now,
    });
    transaction.update(orderRef, {
      status: orderStatus,
      reconciliationReason: input.reason || input.eventType,
      reconciledAt: now,
      updatedAt: now,
    });

    if (revoke && entitlementRef && entitlementSnap?.exists) {
      transaction.update(entitlementRef, {
        status: input.action === "dispute" ? "disputed" : "refunded",
        revokedByOrderId: input.orderId,
        revocationReason: input.reason || input.eventType,
        updatedAt: now,
      });
      transaction.create(
        db.collection(COLLECTIONS.users).doc(uid).collection("notifications").doc(input.providerEventId),
        {
          title: input.action === "dispute" ? "Payment dispute recorded" : "Refund completed",
          message: input.action === "dispute"
            ? "Your Pro access was revoked while the payment dispute is reviewed. Contact support if this is unexpected."
            : "Your payment was refunded and the associated Pro access was revoked.",
          type: "entitlement_revoked",
          orderId: input.orderId,
          createdAt: now,
        },
      );
    }

    return "reconciled";
  });
}
