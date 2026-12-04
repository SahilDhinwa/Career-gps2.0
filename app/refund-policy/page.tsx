import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | ATREYA Med",
  description:
    "Clear refund eligibility, cancellation rules, and processing timelines for ATREYA Med digital passes.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <div data-page-main="" className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6">
      <article className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-surfaceBorder bg-surface px-4 py-2 text-xs font-bold text-foreground/80 hover:border-primary/50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="rounded-2xl border border-surfaceBorder bg-surface p-6 sm:p-10 space-y-6">
          <header className="border-b border-surfaceBorder pb-5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
              Billing &amp; Consumer Policy
            </p>
            <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground">
              Refund &amp; Cancellation Policy
            </h1>
            <p className="mt-2 text-xs text-foreground/60">
              Last Updated: {MERCHANT_INFO.lastUpdated} · Operated by{" "}
              {MERCHANT_INFO.legalName} ({MERCHANT_INFO.brandName})
            </p>
          </header>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              1. Nature of Digital Educational Passes
            </h2>
            <p>
              All paid offerings on <strong>{MERCHANT_INFO.brandName}</strong>{" "}
              are instant-access digital educational passes (handwritten BAMS
              notes, solved PYQs, MCQ practice sets, and clinical reference
              modules). Because digital access is provisioned immediately upon
              payment verification,{" "}
              <strong>
                digital passes are non-refundable once activated and accessed
              </strong>
              , except under the specific conditions listed below.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">5. Access after refunds or disputes</h2>
            <p>
              A full refund, reversal, or payment dispute revokes the Pro entitlement
              associated with that order when the provider event is reconciled. A
              partial refund is recorded for support review and does not silently
              change access. Every change is retained in the payment event and
              entitlement audit history.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              2. Eligible Refund Scenarios
            </h2>
            <p>
              We approve full refunds in the following verified situations when
              reported within{" "}
              <strong>{MERCHANT_INFO.refundReportWindowHours} hours</strong> of
              the transaction:
            </p>
            <ul className="space-y-2 pt-1">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Duplicate Payment:</strong> You were accidentally
                  charged twice for the same pass due to a network or bank
                  gateway retry.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Unresolved Technical Access Issue:</strong> Payment
                  was successfully deducted, your Pro pass could not be
                  activated on your account, and our support team is unable to
                  resolve the access issue within 48 hours of your report.
                </span>
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              3. Cancellations
            </h2>
            <p>
              All ATREYA Med passes are one-time payments with{" "}
              <strong>no automatic recurring billing</strong>. You never need to
              cancel a subscription to stop future charges—your pass simply
              expires automatically at the end of its validity period (30, 180,
              or 365 days).
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              4. Refund Timeline &amp; How to Request
            </h2>
            <div className="rounded-xl border border-surfaceBorder bg-background p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm">
                Approved refunds are initiated via Razorpay and credited back to
                your <strong>original payment method</strong> (UPI, bank
                account, or card) within{" "}
                <strong>{MERCHANT_INFO.refundProcessingDays}</strong>, depending
                on your bank&apos;s settlement cycle.
              </p>
            </div>
            <p className="pt-2">
              To raise a refund request within{" "}
              {MERCHANT_INFO.refundReportWindowHours} hours of payment, email{" "}
              <a
                href={`mailto:${MERCHANT_INFO.email}`}
                className="text-primary underline font-semibold"
              >
                {MERCHANT_INFO.email}
              </a>{" "}
              or WhatsApp <strong>{MERCHANT_INFO.phoneDisplay}</strong> (
              {MERCHANT_INFO.supportHours}) with:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your registered ATREYA Med email address</li>
              <li>Razorpay Payment ID / Order ID (or UPI transaction screenshot)</li>
              <li>Brief description of the duplicate charge or technical issue</li>
            </ul>
          </section>
        </div>
      </article>
    </div>
  );
}
