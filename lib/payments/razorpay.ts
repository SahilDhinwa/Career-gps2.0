import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";
import { getPaidPlan, type PaidPlanId } from "./plans";

export const PAYMENT_ORDERS_COLLECTION = "payment_orders";

let cachedClient: Razorpay | null = null;

export function getRazorpayPublicKey(): string {
  const keyId =
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

  if (!keyId) {
    throw new Error("Razorpay Key ID is not configured.");
  }

  return keyId;
}

export function getRazorpaySecret(): string {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    throw new Error("Razorpay Key Secret is not configured.");
  }

  return keySecret;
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
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error("RAZORPAY_WEBHOOK_SECRET is not configured.");
  }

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
}

export interface ActivateOrderResult {
  alreadyProcessed: boolean;
  uid: string;
  planId: PaidPlanId;
  expiresAtIso: string;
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
    const orderSnap = await transaction.get(orderRef);

    if (!orderSnap.exists) {
      throw new Error("Order record not found.");
    }

    const orderData = orderSnap.data() as Record<string, unknown>;
    const orderUid =
      typeof orderData.uid === "string" ? orderData.uid : "";
    const plan = getPaidPlan(orderData.planId);

    if (!orderUid || !plan) {
      throw new Error("Order record is malformed.");
    }

    if (input.expectedUid && orderUid !== input.expectedUid) {
      throw new Error("Order does not belong to this account.");
    }

    const orderAmount =
      typeof orderData.amountPaise === "number"
        ? orderData.amountPaise
        : plan.amountPaise;

    if (
      typeof input.capturedAmountPaise === "number" &&
      input.capturedAmountPaise !== orderAmount
    ) {
      throw new Error("Captured payment amount does not match order.");
    }

    // Idempotency guard: never double-extend if verify + webhook both arrive.
    if (orderData.status === "paid") {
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

    const userRef = db.collection("users").doc(orderUid);
    const userSnap = await transaction.get(userRef);
    const userData = userSnap.data() as
      | Record<string, unknown>
      | undefined;

    const nowMs = Date.now();
    const existingExpiryMs =
      userData?.premiumExpiresAt instanceof Timestamp
        ? userData.premiumExpiresAt.toMillis()
        : 0;

    // If renewing before current pass expires, stack duration onto current expiry.
    const baseMs = Math.max(nowMs, existingExpiryMs);
    const newExpiryMs =
      baseMs + plan.durationDays * 24 * 60 * 60 * 1000;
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
      userRef,
      {
        uid: orderUid,
        ...(typeof orderData.email === "string" && orderData.email
          ? { email: orderData.email }
          : {}),
        isPremium: true,
        premiumPlanId: plan.id,
        premiumPlanName: plan.name,
        premiumExpiresAt: newExpiryTimestamp,
        lastOrderId: input.orderId,
        lastPaymentId: input.paymentId,
        premiumUpdatedAt: serverNow,
      },
      { merge: true }
    );

    return {
      alreadyProcessed: false,
      uid: orderUid,
      planId: plan.id,
      expiresAtIso: new Date(newExpiryMs).toISOString(),
    };
  });
}
