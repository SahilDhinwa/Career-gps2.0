export type PaymentOrderStatus = "created" | "failed" | "paid" | "refunded" | "partially_refunded" | "disputed";

export function paymentTransitionAllowed(from: PaymentOrderStatus, to: PaymentOrderStatus): boolean {
  if (from === to) return true;
  const allowed: Record<PaymentOrderStatus, readonly PaymentOrderStatus[]> = {
    created: ["failed", "paid"],
    failed: ["paid"],
    paid: ["refunded", "partially_refunded", "disputed"],
    partially_refunded: ["refunded", "disputed"],
    refunded: [],
    disputed: ["refunded"],
  };
  return allowed[from].includes(to);
}

export function validateCapturedPayment(input: {
  providerOrderId: string;
  expectedOrderId: string;
  amountPaise: number;
  expectedAmountPaise: number;
  currency: string;
  expectedCurrency: string;
  captured: boolean;
  status: string;
}): "ok" | "order" | "amount" | "currency" | "uncaptured" {
  if (input.providerOrderId !== input.expectedOrderId) return "order";
  if (input.amountPaise !== input.expectedAmountPaise) return "amount";
  if (input.currency.toUpperCase() !== input.expectedCurrency.toUpperCase()) return "currency";
  if (!input.captured || input.status !== "captured") return "uncaptured";
  return "ok";
}

export function adverseEventRevokesAccess(action: "full_refund" | "partial_refund" | "dispute" | "refund_failed"): boolean {
  return action === "full_refund" || action === "dispute";
}

export function extendedExpiry(nowMs: number, currentExpiryMs: number, durationDays: number): number {
  return Math.max(nowMs, currentExpiryMs) + durationDays * 86_400_000;
}
