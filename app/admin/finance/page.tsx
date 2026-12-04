"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Finance = { generatedAt: string; counts: Record<string, number>; capturedPaise: number; reviewCount: number; recent: Array<{ orderId: string; status: string; planId: string | null; amountPaise: number; updatedAt: string | null; needsReview: boolean; reviewReason: string | null }> };

export default function FinanceOperationsPage() {
  const [data, setData] = useState<Finance | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/finance", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => { if (!response.ok) throw new Error(response.status === 403 ? "Administrator access required." : "Unable to load finance data."); return response.json(); })
      .then(setData).catch((reason) => setError(reason.message));
  }, []);
  return (
    <section className="min-h-screen bg-[#030807] px-6 py-12 text-zinc-100">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="text-emerald-400 underline">← Admin console</Link>
        <h1 className="mt-5 text-3xl font-extrabold">Financial operations</h1>
        <p className="mt-2 text-zinc-400">Recent provider orders, reconciliation states, and review queue.</p>
        {error && <p role="alert" className="mt-6 rounded-lg border border-red-700 p-4 text-red-300">{error}</p>}
        {data && <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Object.entries(data.counts).map(([state, count]) => <div key={state} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"><p className="text-xs uppercase text-zinc-500">{state.replaceAll("_", " ")}</p><p className="mt-2 text-2xl font-bold">{count}</p></div>)}
          </div>
          <p className="mt-6 text-lg">Captured in current bounded view: <strong>₹{(data.capturedPaise / 100).toFixed(2)}</strong> · Flagged for review: <strong>{data.reviewCount}</strong></p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-sm"><thead className="bg-zinc-900"><tr><th className="p-3">Order</th><th className="p-3">Plan</th><th className="p-3">Amount</th><th className="p-3">State</th><th className="p-3">Updated</th><th className="p-3">Review</th></tr></thead><tbody>{data.recent.map((order) => <tr key={order.orderId} className={order.needsReview ? "border-t border-amber-800/50 bg-amber-950/10" : "border-t border-zinc-800"}><td className="p-3 font-mono text-xs">{order.orderId}</td><td className="p-3">{order.planId || "—"}</td><td className="p-3">₹{(order.amountPaise / 100).toFixed(2)}</td><td className="p-3">{order.status}</td><td className="p-3">{order.updatedAt ? new Date(order.updatedAt).toLocaleString("en-IN") : "—"}</td><td className="p-3 text-amber-300">{order.reviewReason || "—"}</td></tr>)}</tbody></table>
          </div>
        </>}
      </div>
    </section>
  );
}
