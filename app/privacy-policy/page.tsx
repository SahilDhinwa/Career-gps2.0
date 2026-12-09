import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { MERCHANT_INFO } from "../../lib/legal/merchant";
import PrivacyControls from "../../components/PrivacyControls";

export const metadata: Metadata = {
  title: "Privacy Policy | ATREYA Med",
  description:
    "How ATREYA Med collects, uses, stores, and protects student and visitor data.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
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
              Legal Disclosure
            </p>
            <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground">
              Privacy Policy
            </h1>
            <p className="mt-2 text-xs text-foreground/60">
              Last Updated: {MERCHANT_INFO.lastUpdated} · Operated by{" "}
              {MERCHANT_INFO.legalName} ({MERCHANT_INFO.brandName})
            </p>
          </header>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              1. Information We Collect
            </h2>
            <p>
              When you register, study, or purchase a digital pass on{" "}
              <strong>{MERCHANT_INFO.brandName}</strong>, we collect only the
              information necessary to deliver and secure the service:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Account Details:</strong> Your name, email address,
                profile photo (if signing in via Google/Firebase Auth), and
                unique user identifier. If you choose one, we also store your
                account audience (doctor, medical intern, BAMS/AIAPGET learner,
                or Ayurveda explorer) to personalise navigation.
              </li>
              <li>
                <strong>Professional Credential Application:</strong> For doctor
                and intern applicants, qualification, registration number,
                registering council, state, institution and, for interns,
                supervisor and expected-completion details. Access remains
                blocked until an administrator records a manual registry check.
              </li>
              <li>
                <strong>Coded Clinical Research Records:</strong> A coded patient
                reference, selected findings, generated research candidate,
                rules-engine version, clinician outcome, final diagnosis,
                confirmation basis and test or follow-up summary. Do not enter a
                patient&apos;s name, contact details, full report, address or other
                direct identifier.
              </li>
              <li>
                <strong>Academic Progress:</strong> Syllabus checklist progress,
                MCQ practice records, and plan entitlement status stored in
                Google Cloud Firestore.
              </li>
              <li>
                <strong>Payment Records:</strong> Razorpay Order ID, Payment ID,
                selected plan, and transaction status.{" "}
                <strong>
                  We never see, collect, or store your UPI PIN, bank login, or
                  credit/debit card numbers
                </strong>
                ; all payment credentials are handled directly by Razorpay under
                PCI-DSS standards.
              </li>
              <li>
                <strong>Visitor Analytics &amp; Security Logs:</strong> Session
                cookies, an anonymous visitor identifier, optional display
                name, route visits, and one-way keyed IP hashes used only for
                abuse controls and aggregate uniqueness. Raw IP addresses and
                GPS coordinates are not stored by the application.
              </li>
              <li>
                <strong>Ayurveda Basics Activity:</strong> We count lesson opens, correct quiz completions, new Explorer signups from the lesson, and clicks on the Dinacharya course interest button in daily totals. Visits from our tagged lesson link are also counted in a separate set of totals. These totals contain no names, email addresses, or account identifiers.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              2. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Authenticate your account and maintain secure login sessions.
              </li>
              <li>
                Verify Razorpay payments server-side and activate your purchased
                digital access pass.
              </li>
              <li>
                Sync study checklists and personalise educational navigation
                for your selected learning audience.
              </li>
              <li>
                Verify professional applications and operate the clinician-only
                diagnostic research pilot, including outcome validation, safety
                monitoring, audit and model-performance analysis.
              </li>
              <li>
                Protect the platform against spam, unauthorized access, and
                automated abuse.
              </li>
              <li>
                Respond to support emails, WhatsApp inquiries, and refund
                requests.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              3. Third-Party Infrastructure &amp; Data Sharing
            </h2>
            <p>
              We do not sell or rent your personal data to advertisers or third
              parties. We use trusted service providers solely to operate the
              platform: <strong>Google Firebase</strong> (authentication and
              database), <strong>Vercel</strong> (application hosting), and{" "}
              <strong>Razorpay</strong> (payment processing). If you choose the
              WhatsApp support link, WhatsApp processes the message under its own
              privacy terms; no message is sent until you open and use that service.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              4. Cookies &amp; Local Storage
            </h2>
            <p>
              We use HTTP-only cookies for authenticated sessions and visitor
              deduplication, along with browser local storage for theme
              preferences (Light, Dark, Batman Mode), checkout continuity, and
              guest-only learning progress. Clearing browser storage removes these
              local preferences and unsynced guest progress.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              5. Clinical Research Safeguards
            </h2>
            <p>
              The Diagnosis Hub is a restricted research workflow, not a
              validated autonomous diagnosis or treatment service. Participating
              clinicians must continue ordinary examination, testing, treatment
              and emergency escalation independently. Research use must follow
              the approved protocol, consent process and applicable ethics or
              institutional review. Intern access is supervised. We restrict the
              product to coded references and role-gated server APIs; authorised
              administrators may review credential and research audit records.
            </p>
            <p>
              Clinical research retention, access and deletion are governed by
              the approved study protocol and applicable legal, ethical and
              medical-record obligations. De-identification requests may be
              limited where an audit record must be preserved by law or an
              approved research protocol.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              6. Minors
            </h2>
            <p>
              Account holders must be at least 18 years old. A learner under 18
              may use a guardian-managed account under that guardian&apos;s
              supervision. The service is not intentionally directed to children
              under 13. A parent or guardian may request access, correction, or
              deletion using the contact below.
            </p>
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-foreground">
              7. Data Retention &amp; Deletion Requests
            </h2>
            <p>
              Account and study data is retained while your account remains
              active. Anonymous visitor records expire after 90 days; short-lived
              session and rate-limit records expire earlier. Payment and entitlement
              audit logs are retained for accounting, fraud, dispute, and tax
              obligations. You may request access to, correction of, or
              deletion of your personal account data at any time by emailing{" "}
              <a
                href={`mailto:${MERCHANT_INFO.email}`}
                className="text-primary underline"
              >
                {MERCHANT_INFO.email}
              </a>
              .
            </p>
            <PrivacyControls />
          </section>

          <section className="space-y-2 text-sm text-foreground/80 leading-relaxed border-t border-surfaceBorder pt-5">
            <h2 className="font-heading text-lg font-bold text-foreground">
              8. Contact &amp; Grievance Officer
            </h2>
            <p>
              <strong>{MERCHANT_INFO.legalName}</strong> —{" "}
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
