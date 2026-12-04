import { NextRequest, NextResponse } from "next/server";
import {
  PaymentAuthError,
  requireAuthenticatedUser,
} from "../../../../lib/auth/payment-user";
import {
  activatePaidOrder,
  fetchVerifiedProviderPayment,
  PaymentStateError,
  verifyCheckoutSignature,
} from "../../../../lib/payments/razorpay";
import { createHash } from "node:crypto";
import { BodyLimitError, readBoundedJson } from "../../../../lib/http/bounded-body";
import { consumeRateLimit, trustedClientSignal } from "../../../../lib/http/rate-limit";
import { logServerEvent, requestId } from "../../../../lib/observability/server";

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
  const correlationId = requestId(request);
  try {
    const origin = request.headers.get("origin");
    if (!origin || origin !== request.nextUrl.origin) {
      return jsonError("Invalid request origin.", 403);
    }

    const user = await requireAuthenticatedUser(request);

    const rateLimit = await consumeRateLimit({
      namespace: "payment-verify",
      identifier: `${user.uid}:${trustedClientSignal(request)}`,
      limit: 15,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many verification attempts." },
        {
          status: 429,
          headers: { ...HEADERS, "Retry-After": String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    let body: unknown;
    try {
      body = await readBoundedJson(request, 16_000);
    } catch (error) {
      if (error instanceof BodyLimitError) {
        return jsonError("Verification payload is too large.", 413);
      }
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

    const providerPayment = await fetchVerifiedProviderPayment(
      paymentId,
      orderId
    );
    const verificationId = `verify_${createHash("sha256")
      .update(`${orderId}:${paymentId}`)
      .digest("hex")}`;

    const activation = await activatePaidOrder({
      orderId,
      paymentId,
      expectedUid: user.uid,
      source: "verify_api",
      capturedAmountPaise: providerPayment.amountPaise,
      capturedCurrency: providerPayment.currency,
      providerEventId: verificationId,
      eventType: "payment.client_verified",
    });
    logServerEvent("info", "payment.checkout_verified", { correlationId, orderId, paymentId, alreadyProcessed: activation.alreadyProcessed });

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

    if (error instanceof PaymentStateError) {
      const pending = error.code === "PAYMENT_NOT_CAPTURED";
      return NextResponse.json(
        {
          success: false,
          pending,
          code: error.code,
          error: error.message,
        },
        { status: pending ? 202 : 400, headers: HEADERS }
      );
    }

    logServerEvent("error", "payment.verification_failed", { correlationId, errorType: error instanceof Error ? error.name : "unknown" });
    return jsonError(
      "Payment verification failed. If money was deducted, your access will sync automatically or contact support.",
      500
    );
  }
}
