"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  AlertTriangle,
  Lock,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PAID_PLANS, type PaidPlanId } from "../lib/payments/plans";
import { trackProductEvent } from "../lib/analytics/client";

interface RazorpayHandlerResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayHandlerResponse) => Promise<void>;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

interface PremiumPaymentButtonProps {
  planId?: PaidPlanId;
  label?: string;
  className?: string;
  onSuccess?: () => void;
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  const existing = document.querySelector(
    'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
  ) as HTMLScriptElement | null;

  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), {
        once: true,
      });
      existing.addEventListener("error", () => resolve(false), { once: true });
    });
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function checkoutIntentKey(planId: PaidPlanId): string {
  const storageKey = `atreya_checkout_intent_${planId}`;
  const queryKey = new URLSearchParams(window.location.search).get("checkoutIntent");
  if (queryKey && /^[A-Za-z0-9_-]{16,80}$/.test(queryKey)) {
    try { localStorage.setItem(storageKey, JSON.stringify({ key: queryKey, createdAt: Date.now() })); } catch { /* optional continuity */ }
    return queryKey;
  }
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (stored && /^[A-Za-z0-9_-]{16,80}$/.test(stored.key) && Date.now() - Number(stored.createdAt) < 15 * 60_000) return stored.key;
  } catch { /* create a fresh intent */ }
  const key = crypto.randomUUID().replaceAll("-", "");
  try { localStorage.setItem(storageKey, JSON.stringify({ key, createdAt: Date.now() })); } catch { /* in-memory request still works */ }
  return key;
}

export default function PremiumPaymentButton({
  planId = "semester",
  label,
  className,
  onSuccess,
}: PremiumPaymentButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, refreshUserData } = useAuth();

  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const plan = PAID_PLANS[planId];
  const paymentsEnabled = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

  const handlePaymentClick = async () => {
    if (isProcessing) return;
    trackProductEvent({ name: "plan_select", route: "/pricing", planId, value: plan.amountPaise });
    const intentKey = checkoutIntentKey(planId);

    if (!user) {
      trackProductEvent({ name: "auth_start", route: "/pricing", planId });
      const resumeParams = new URLSearchParams({ plan: planId, resume: "1", source: pathname || "/pricing", checkoutIntent: intentKey });
      const resume = `/pricing?${resumeParams.toString()}`;
      router.push(`/account/login?redirect=${encodeURIComponent(resume)}`);
      return;
    }

    setIsProcessing(true);
    setStatusMessage(null);

    try {
      trackProductEvent({ name: "checkout_start", route: "/pricing", planId, value: plan.amountPaise });
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setStatusMessage({
          type: "error",
          text: "Razorpay Checkout failed to load. Please check your internet connection and retry.",
        });
        setIsProcessing(false);
        return;
      }

      const idToken = await user.getIdToken();

      const orderRes = await fetch("/api/razorpay", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          planId,
          idempotencyKey: intentKey,
        }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success || !orderData.orderId) {
        throw new Error(
          orderData.error || "Unable to start checkout. Please try again."
        );
      }

      const options: RazorpayCheckoutOptions = {
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "ATREYA Med",
        description: orderData.description || plan.description,
        order_id: orderData.orderId,
        handler: async (response: RazorpayHandlerResponse) => {
          try {
            const freshToken = await user.getIdToken();

            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              credentials: "same-origin",
              cache: "no-store",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${freshToken}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(
                verifyData.error ||
                  `Verification delayed for Payment ID ${response.razorpay_payment_id}.`
              );
            }

            await refreshUserData();
            trackProductEvent({ name: "checkout_success", route: "/purchase/success", planId, value: plan.amountPaise });
            if (new URLSearchParams(window.location.search).get("intent") === "renewal") {
              trackProductEvent({ name: "renewal_success", route: "/purchase/success", planId, value: plan.amountPaise });
            }
            try { localStorage.removeItem(`atreya_checkout_intent_${planId}`); } catch { /* optional continuity */ }

            setStatusMessage({
              type: "success",
              text: `${plan.name} activated! Your ATREYA Med Pro access is live.`,
            });

            onSuccess?.();
            router.push(`/purchase/success?plan=${encodeURIComponent(activationPlan(verifyData.planId, planId))}`);
          } catch (verifyError) {
            trackProductEvent({ name: "checkout_failure", route: "/pricing", planId });
            const message =
              verifyError instanceof Error
                ? verifyError.message
                : "Verification failed. Please contact support with your payment ID.";
            setStatusMessage({
              type: "error",
              text: `${message} (Payment ID: ${response.razorpay_payment_id})`,
            });
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user.displayName || "",
          email: user.email || "",
        },
        theme: {
          color: "#114232",
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (error) {
      setStatusMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not initialize payment. Please retry.",
      });
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full space-y-2.5">
      <button
        type="button"
        onClick={() => void handlePaymentClick()}
        disabled={isProcessing || !paymentsEnabled}
        className={
          className ||
          "w-full bg-primary text-white py-3.5 px-6 font-bold rounded-xl shadow-md hover:bg-primaryHover transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        }
      >
        {!paymentsEnabled ? (
          <>
            <AlertTriangle className="w-4 h-4" />
            <span>Checkout temporarily paused</span>
          </>
        ) : isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Connecting to Razorpay...</span>
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            <span>{label || `Unlock for ₹${plan.priceInr}`}</span>
          </>
        )}
      </button>

      {!paymentsEnabled && (
        <p role="status" className="text-center text-xs text-warningText">
          Payments will open after content-rights and production recovery checks are approved.
        </p>
      )}

      {statusMessage && (
        <p
          role="status"
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
            statusMessage.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </p>
      )}
    </div>
  );
}

function activationPlan(value: unknown, fallback: PaidPlanId): PaidPlanId {
  return value === "monthly" || value === "semester" || value === "annual" ? value : fallback;
}
