import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

export const metadata: Metadata = {
  title: "Terms & Conditions | ATREYA Med",
  description:
    "Terms of service, digital access license, and clinical/educational disclaimers for ATREYA Med.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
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
              Terms of Service
            </p>
            <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground">
              Terms &amp; Conditions
            </h1>
            <p className="mt-2 text-xs text-foreground/60">
              Last Updated: {MERCHANT_INFO.lastUpdated} · Operated by{" "}
              {MERCHANT_INFO.legalName} ({MERCHANT_INFO.brandName})
            </p>
          </header>

          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-foreground/90">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p>
              <strong>Medical &amp; Educational Disclaimer:</strong> All content
              on {MERCHANT_INFO.brandName}—including handwritten BAMS notes,
              Dravyaguna monographs, Dinacharya modules, and the Differential
              Diagnosis Hub—has a stated educational or restricted research
              purpose. The Diagnosis Hub produces a research candidate, not a
              confirmed diagnosis, prescription or test order. It is not a
              substitute for independent licensed clinical judgment, patient
              examination, investigation, treatment, supervision, or emergency
              medical care.
            </p>
          </div>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or purchasing a digital pass on{" "}
              <strong>{MERCHANT_INFO.brandName}</strong>, operated by{" "}
              <strong>{MERCHANT_INFO.legalName}</strong>, you agree to be bound
              by these Terms &amp; Conditions, our{" "}
              <Link href="/privacy-policy" className="text-primary underline">
                Privacy Policy
              </Link>
              , and our{" "}
              <Link href="/refund-policy" className="text-primary underline">
                Refund &amp; Cancellation Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Clinical research access
            </h2>
            <p>
              Doctor and intern access requires a truthful professional
              application and manual verification. Verification may be revoked
              if a registration expires, cannot be confirmed, or the account is
              misused. Interns may use the workspace only under the named
              supervisor. Participants must use coded patient references, obtain
              consent required by the approved protocol, avoid direct patient
              identifiers, and record outcomes honestly. Platform output must
              not determine care or delay urgent escalation.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">Age and minors</h2>
            <p>
              Account holders must be 18 or older. A learner under 18 may use the
              service only with authorization and supervision from a parent or legal
              guardian, who accepts these terms and is responsible for purchases.
              The service is not intentionally directed to children under 13.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              2. Digital Access Passes &amp; Payments
            </h2>
            <p>
              Paid plans displayed on{" "}
              <Link href="/pricing" className="text-primary underline">
                /pricing
              </Link>{" "}
              are one-time digital access passes billed in Indian Rupees (INR)
              through Razorpay. Access is activated digitally on your registered
              account for the exact duration of the selected pass (30 days, 180
              days, or 365 days) and does not auto-renew.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              3. Acceptable Use &amp; Intellectual Property
            </h2>
            <p>
              All handwritten study layouts, original diagrams, curated MCQ
              sets, and clinical tables are the intellectual property of{" "}
              {MERCHANT_INFO.legalName} / {MERCHANT_INFO.brandName}. Your
              account grants a personal, non-transferable license for individual
              study. Account sharing, bulk scraping, commercial resale, or
              unauthorized redistribution of gated study assets is prohibited
              and may result in account suspension without refund.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              4. Service Availability &amp; Updates
            </h2>
            <p>
              We continuously expand chapters, question banks, and clinical
              modules. While we aim for uninterrupted uptime, temporary
              maintenance windows may occur. We reserve the right to update
              features or plan pricing for future purchases without affecting
              already active passes.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              5. Limitation of Liability &amp; Governing Law
            </h2>
            <p>
              To the maximum extent permitted under applicable Indian law,{" "}
              {MERCHANT_INFO.legalName} shall not be liable for indirect,
              incidental, or consequential damages arising from exam outcomes or
              clinical decisions made using reference materials on this site.
              These terms are governed by the laws of India, with exclusive
              jurisdiction in the courts of{" "}
              <strong>{MERCHANT_INFO.jurisdiction}</strong>.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed border-t border-surfaceBorder pt-5">
            <h2 className="font-heading text-lg font-bold text-foreground">
              6. Contact Information
            </h2>
            <p>
              <strong>{MERCHANT_INFO.legalName}</strong> ·{" "}
              {MERCHANT_INFO.fullAddress}
              <br />
              Email: {MERCHANT_INFO.email} · Phone: {MERCHANT_INFO.phoneDisplay}{" "}
              ({MERCHANT_INFO.supportHours})
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
