import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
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

    let body: unknown;
    try {
      body = await request.json();
    } catch {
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

    const receipt = `atreya_${plan.id}_${randomBytes(6).toString("hex")}`.slice(
      0,
      40
    );

    const razorpay = getRazorpayClient();

    const order = await razorpay.orders.create({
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

    const db = getAdminDb();
    await db
      .collection(PAYMENT_ORDERS_COLLECTION)
      .doc(order.id)
      .set({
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
      });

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
