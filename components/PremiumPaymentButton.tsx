"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  AlertTriangle,
  Lock,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PAID_PLANS, type PaidPlanId } from "../lib/payments/plans";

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

export default function PremiumPaymentButton({
  planId = "semester",
  label,
  className,
  onSuccess,
}: PremiumPaymentButtonProps) {
  const router = useRouter();
  const { user, refreshUserData } = useAuth();

  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const plan = PAID_PLANS[planId];

  const handlePaymentClick = async () => {
    if (isProcessing) return;

    if (!user) {
      router.push("/account/login?redirect=/pricing");
      return;
    }

    setIsProcessing(true);
    setStatusMessage(null);

    try {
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
        body: JSON.stringify({ planId }),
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

            setStatusMessage({
              type: "success",
              text: `${plan.name} activated! Your ATREYA Med Pro access is live.`,
            });

            onSuccess?.();
          } catch (verifyError) {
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
        disabled={isProcessing}
        className={
          className ||
          "w-full bg-primary text-white py-3.5 px-6 font-bold rounded-xl shadow-md hover:bg-primaryHover transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        }
      >
        {isProcessing ? (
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
