"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Receipt = { orderId: string; planName: string; amountPaise: number; currency: string; paidAt: string | null; expiresAt: string | null };

export default function PurchaseSuccessPage() {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/account/receipt", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => { if (!response.ok) throw new Error("Receipt is still syncing."); return response.json(); })
      .then((body) => setReceipt(body.receipt))
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Receipt unavailable."));
  }, []);
  return (
    <section className="mx-auto max-w-2xl px-6 py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-successText">Payment verified</p>
      <h1 className="mt-3 text-4xl font-extrabold">Your Pro access is active</h1>
      <p className="mt-3 text-foreground/70">Start with the protected study library or review your pass from your profile.</p>
      {receipt && (
        <dl className="mx-auto mt-8 grid max-w-lg grid-cols-2 gap-3 rounded-xl border border-surfaceBorder bg-surface p-6 text-left text-sm">
          <dt>Plan</dt><dd className="font-bold">{receipt.planName}</dd>
          <dt>Amount</dt><dd className="font-bold">₹{(receipt.amountPaise / 100).toFixed(2)}</dd>
          <dt>Order</dt><dd className="break-all font-mono text-xs">{receipt.orderId}</dd>
          <dt>Access until</dt><dd className="font-bold">{receipt.expiresAt ? new Date(receipt.expiresAt).toLocaleDateString("en-IN") : "Active"}</dd>
        </dl>
      )}
      {error && <p role="status" className="mt-6 text-sm text-warningText">{error}</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/bams-hub/notes" className="rounded-xl bg-primary px-5 py-3 font-bold text-white">Open Pro notes</Link>
        <Link href="/profile" className="rounded-xl border border-surfaceBorder px-5 py-3 font-bold">View profile</Link>
        <Link href="/refund-policy" className="rounded-xl border border-surfaceBorder px-5 py-3 font-bold">Refund policy</Link>
        <Link href="/contact" className="rounded-xl border border-surfaceBorder px-5 py-3 font-bold">Payment support</Link>
      </div>
    </section>
  );
}
