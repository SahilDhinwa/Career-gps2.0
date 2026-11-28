import { NextRequest, NextResponse } from "next/server";
import {
  PaymentAuthError,
  requireAuthenticatedUser,
} from "../../../../lib/auth/payment-user";
import {
  activatePaidOrder,
  verifyCheckoutSignature,
} from "../../../../lib/payments/razorpay";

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

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Invalid verification payload.", 400);
    }

    const payload = body as Record<string, unknown>;
    const orderId =
      typeof payload.razorpay_order_id === "string"
        ? payload.razorpay_order_id.trim()
        : "";
    const paymentId =
      typeof payload.razorpay_payment_id === "string"
        ? payload.razorpay_payment_id.trim()
        : "";
    const signature =
      typeof payload.razorpay_signature === "string"
        ? payload.razorpay_signature.trim()
        : "";

    if (!orderId || !paymentId || !signature) {
      return jsonError(
        "Missing required Razorpay verification fields.",
        400
      );
    }

    const isAuthentic = verifyCheckoutSignature(
      orderId,
      paymentId,
      signature
    );

    if (!isAuthentic) {
      return jsonError("Payment signature verification failed.", 400);
    }

    const activation = await activatePaidOrder({
      orderId,
      paymentId,
      expectedUid: user.uid,
      source: "verify_api",
    });

    return NextResponse.json(
      {
        success: true,
        alreadyProcessed: activation.alreadyProcessed,
        planId: activation.planId,
        expiresAt: activation.expiresAtIso,
      },
      { status: 200, headers: HEADERS }
    );
  } catch (error) {
    if (error instanceof PaymentAuthError) {
      return jsonError(error.message, error.status);
    }

    console.error("Razorpay payment verification failed:", error);
    return jsonError(
      "Payment verification failed. If money was deducted, your access will sync automatically or contact support.",
      500
    );
  }
}
