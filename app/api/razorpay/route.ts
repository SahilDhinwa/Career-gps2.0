import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "../../../lib/firebase-admin";
import {
  PaymentAuthError,
  requireAuthenticatedUser,
} from "../../../lib/auth/payment-user";
import { getPaidPlan } from "../../../lib/payments/plans";
import {
  PAYMENT_ORDERS_COLLECTION,
  getRazorpayClient,
  getRazorpayPublicKey,
} from "../../../lib/payments/razorpay";
import { BodyLimitError, readBoundedJson } from "../../../lib/http/bounded-body";
import { consumeRateLimit, trustedClientSignal } from "../../../lib/http/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    { status, headers: HEADERS }
  );
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (!origin || origin !== request.nextUrl.origin) {
      return jsonError("Invalid request origin.", 403);
    }

    const user = await requireAuthenticatedUser(request);
    if (process.env.PAYMENTS_ENABLED !== "true") {
      return jsonError("Checkout is temporarily paused while production approvals are completed.", 503);
    }

    const rateLimit = await consumeRateLimit({
      namespace: "payment-order",
      identifier: `${user.uid}:${trustedClientSignal(request)}`,
      limit: 8,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many checkout attempts." },
        {
          status: 429,
          headers: { ...HEADERS, "Retry-After": String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    let body: unknown;
    try {
      body = await readBoundedJson(request, 8_000);
    } catch (error) {
      if (error instanceof BodyLimitError) {
        return jsonError("Checkout request is too large.", 413);
      }
      return jsonError("Invalid JSON request body.", 400);
    }

    const requestedPlanId =
      body &&
      typeof body === "object" &&
      "planId" in body
        ? (body as Record<string, unknown>).planId
        : "semester";

    const plan = getPaidPlan(requestedPlanId);
    if (!plan) {
      return jsonError("Invalid subscription plan selected.", 400);
    }

    const idempotencyKey =
      body && typeof body === "object" && "idempotencyKey" in body
        ? String((body as Record<string, unknown>).idempotencyKey || "").trim()
        : request.headers.get("idempotency-key")?.trim() || "";
    if (!/^[A-Za-z0-9_-]{16,80}$/.test(idempotencyKey)) {
      return jsonError("A valid checkout idempotency key is required.", 400);
    }

    const db = getAdminDb();
    const intentId = createHash("sha256")
      .update(`${user.uid}:${idempotencyKey}`)
      .digest("hex");
    const intentRef = db.collection("checkout_intents").doc(intentId);
    const claim = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(intentRef);
      const data = snapshot.data();
      if (data?.uid && data.uid !== user.uid) return { state: "invalid" as const };
      if (data?.planId && data.planId !== plan.id) return { state: "invalid" as const };
      if (data?.status === "ready" && typeof data.orderId === "string") {
        return { state: "ready" as const, orderId: data.orderId };
      }
      if (
        data?.status === "creating" &&
        data.updatedAt instanceof Timestamp &&
        Date.now() - data.updatedAt.toMillis() < 120_000
      ) {
        return { state: "creating" as const };
      }
      transaction.set(intentRef, {
        uid: user.uid,
        planId: plan.id,
        status: "creating",
        expiresAt: Timestamp.fromMillis(Date.now() + 15 * 60_000),
        updatedAt: Timestamp.now(),
      });
      return { state: "claimed" as const };
    });

    if (claim.state === "invalid") {
      return jsonError("Idempotency key was already used for another checkout.", 409);
    }
    if (claim.state === "creating") {
      return NextResponse.json(
        { success: false, pending: true, error: "Checkout creation is in progress." },
        { status: 202, headers: { ...HEADERS, "Retry-After": "2" } },
      );
    }
    if (claim.state === "ready") {
      const existing = await db.collection(PAYMENT_ORDERS_COLLECTION).doc(claim.orderId).get();
      const data = existing.data();
      if (existing.exists && data?.status === "created") {
        return NextResponse.json(
          {
            success: true,
            reused: true,
            orderId: existing.id,
            amount: plan.amountPaise,
            currency: "INR",
            planId: plan.id,
            planName: plan.name,
            description: plan.description,
            keyId: getRazorpayPublicKey(),
          },
          { status: 200, headers: HEADERS },
        );
      }
      return jsonError("This checkout key has already been completed or expired.", 409);
    }

    const receipt = `atreya_${plan.id}_${intentId.slice(0, 20)}`.slice(
      0,
      40
    );

    const razorpay = getRazorpayClient();

    let order;
    try {
      order = await razorpay.orders.create({
        amount: plan.amountPaise,
        currency: "INR",
        receipt,
        notes: {
          uid: user.uid,
          planId: plan.id,
          email: user.email || "",
          brand: "ATREYA Med",
        },
      });
    } catch (providerError) {
      await intentRef.set({
        status: "provider_error",
        errorType: providerError instanceof Error ? providerError.name : "unknown",
        expiresAt: Timestamp.fromMillis(Date.now() + 5 * 60_000),
        updatedAt: FieldValue.serverTimestamp(),
      }, { merge: true });
      throw providerError;
    }

    const batch = db.batch();
    batch.set(db.collection(PAYMENT_ORDERS_COLLECTION).doc(order.id), {
        orderId: order.id,
        receipt,
        uid: user.uid,
        email: user.email,
        planId: plan.id,
        planName: plan.name,
        amountPaise: plan.amountPaise,
        currency: "INR",
        durationDays: plan.durationDays,
        status: "created",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        checkoutIntentId: intentId,
      });
    batch.set(intentRef, {
      uid: user.uid,
      planId: plan.id,
      orderId: order.id,
      status: "ready",
      expiresAt: Timestamp.fromMillis(Date.now() + 15 * 60_000),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await batch.commit();

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        amount: plan.amountPaise,
        currency: "INR",
        planId: plan.id,
        planName: plan.name,
        description: plan.description,
        keyId: getRazorpayPublicKey(),
      },
      { status: 200, headers: HEADERS }
    );
  } catch (error) {
    if (error instanceof PaymentAuthError) {
      return jsonError(error.message, error.status);
    }

    console.error("Razorpay order creation failed:", error);
    return jsonError(
      "Could not create payment order. Please try again.",
      500
    );
  }
}
