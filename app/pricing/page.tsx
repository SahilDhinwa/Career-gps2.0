"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ShieldCheck,
  Sparkles,
  BookOpen,
  CreditCard,
} from "lucide-react";
import PremiumPaymentButton from "../../components/PremiumPaymentButton";
import { PAID_PLAN_LIST } from "../../lib/payments/plans";
import { MERCHANT_INFO } from "../../lib/legal/merchant";
import { useAuth } from "../../context/AuthContext";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { trackProductEvent } from "../../lib/analytics/client";

const FREE_FEATURES = [
  "Chapter 1 handwritten notes across core BAMS subjects",
  "Starter MCQ practice sets & sample university questions",
  "Basic Differential Diagnosis Hub OPD symptom filter",
  "Public Ayurveda Global interactive learning modules",
];

export default function PricingPage() {
  const { isPremium, user } = useAuth();
  const params = useSearchParams();
  const selectedPlan = params.get("plan");
  useEffect(() => {
    trackProductEvent({ name: "pricing_view", route: "/pricing" });
  }, []);

  return (
    <div data-page-main="" className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-surfaceBorder bg-surface px-4 py-2 text-xs font-bold text-foreground/80 hover:border-primary/50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          {user && isPremium && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              Pro Access Active
            </span>
          )}
        </div>

        {/* Header */}
        {params.get("resume") === "1" && user && (
          <div role="status" className="mx-auto mb-8 max-w-3xl rounded-xl border border-primary/30 bg-primary/10 p-4 text-center text-sm font-semibold">
            You are signed in. Review the selected pass and continue to secure checkout.
          </div>
        )}
        <header className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-primary mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            Transparent INR Plans · Instant Digital Access
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
            Simple Pricing for BAMS Scholars &amp; Clinicians
          </h1>
          <p className="mt-4 text-sm sm:text-base text-foreground/70 leading-relaxed">
            Start free forever, or unlock complete curriculum-mapped handwritten notebooks,
            solved university papers, and clinical references with a one-time
            UPI, card, or net-banking pass. No recurring auto-debits.
          </p>
        </header>

        {/* Paid Tiers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {PAID_PLAN_LIST.map((plan) => (
            <article
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-6 sm:p-7 transition-all ${
                plan.id === selectedPlan || plan.highlighted
                  ? "border-primary bg-surface shadow-xl ring-1 ring-primary/30"
                  : "border-surfaceBorder bg-surface/80 shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">
                    {plan.billingLabel}
                  </span>
                  {plan.badge && (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <h2 className="font-heading text-xl font-extrabold text-foreground">
                  {plan.name}
                </h2>
                <p className="mt-1 text-xs text-foreground/65">
                  {plan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-surfaceBorder">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-foreground">
                      ₹{plan.priceInr}
                    </span>
                    <span className="text-xs font-semibold text-foreground/60">
                      INR (inclusive of all applicable charges)
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-primary">
                    {plan.perMonthNote}
                  </p>
                </div>

                <ul className="mt-5 mb-7 space-y-3 text-sm text-foreground/80">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <PremiumPaymentButton
                planId={plan.id}
                label={`Get ${plan.billingLabel.split(" ")[0]} Pass — ₹${plan.priceInr}`}
              />
            </article>
          ))}
        </div>

        {/* Free Forever Strip */}
        <section className="rounded-2xl border border-surfaceBorder bg-surface/60 p-6 sm:p-8 mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Free Forever Tier · ₹0
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground">
                Explore ATREYA Med Before You Upgrade
              </h2>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-foreground/75">
                {FREE_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/bams-scholar"
              className="shrink-0 inline-flex items-center justify-center rounded-xl border border-primary/50 bg-background px-6 py-3.5 text-sm font-bold text-primary hover:bg-primary hover:text-white transition-colors"
            >
              Start Studying Free
            </Link>
          </div>
        </section>

        {/* Compliance & Payment Security Footer Note */}
        <section className="rounded-2xl border border-surfaceBorder bg-surface p-6 text-xs text-foreground/70 space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-foreground text-sm">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Secure Checkout &amp; Policy Disclosures</span>
          </div>
          <p className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-foreground/50 shrink-0" />
            <span>
              Payments are processed securely in INR via Razorpay (UPI, Debit/Credit Cards, and Net Banking). Access activates digitally immediately upon server verification.
            </span>
          </p>
          <p>
            Operated by <strong>{MERCHANT_INFO.legalName}</strong> ({MERCHANT_INFO.brandName}). By completing a purchase, you agree to our{" "}
            <Link href="/terms" className="underline text-primary">
              Terms &amp; Conditions
            </Link>
            ,{" "}
            <Link href="/privacy-policy" className="underline text-primary">
              Privacy Policy
            </Link>
            , and{" "}
            <Link href="/refund-policy" className="underline text-primary">
              Refund &amp; Cancellation Policy
            </Link>
            . Support: {MERCHANT_INFO.email} · {MERCHANT_INFO.phoneDisplay} ({MERCHANT_INFO.supportHours}).
          </p>
        </section>
      </div>
    </div>
  );
}
