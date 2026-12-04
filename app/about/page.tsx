import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookOpen,
  Globe,
  ShieldCheck,
  Stethoscope,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

export const metadata: Metadata = {
  title: "About Us | ATREYA Med",
  description:
    "Learn about ATREYA Med — an independent BAMS educational platform and evidence-aware Ayurveda knowledge hub operated by Sahil Dhinwa.",
  alternates: { canonical: "/about" },
};

export default function AboutAtreyaPage() {
  return (
    <div data-page-main="" className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-surfaceBorder bg-surface px-4 py-2 text-xs font-bold text-foreground/80 hover:border-primary/50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <header className="rounded-2xl border border-surfaceBorder bg-surface p-6 sm:p-10 space-y-4">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
            About {MERCHANT_INFO.brandName}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground leading-tight">
            Bridging Classical Ayurvedic Samhitas with Modern Academic &amp; Clinical Clarity
          </h1>
          <p className="text-sm sm:text-base text-foreground/75 leading-relaxed">
            <strong>{MERCHANT_INFO.brandName}</strong> (
            {MERCHANT_INFO.brandTagline}) is a digital medical education
            platform dedicated to making structured, authentic Ayurvedic
            learning accessible to BAMS students across India and curious
            learners worldwide.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-2.5">
            <BookOpen className="w-6 h-6 text-primary" />
            <h2 className="font-heading text-lg font-bold text-foreground">
              BAMS Scholar Vault
            </h2>
            <p className="text-xs sm:text-sm text-foreground/70 leading-relaxed">
              curriculum-mapped handwritten study notes, chapter-wise breakdowns,
              Sanskrit Shloka mnemonics, and university past-paper MCQ practice
              built for 1st, 2nd, and 3rd Professional examinations.
            </p>
          </article>

          <article className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-2.5">
            <Stethoscope className="w-6 h-6 text-primary" />
            <h2 className="font-heading text-lg font-bold text-foreground">
              Clinical Reference Tools
            </h2>
            <p className="text-xs sm:text-sm text-foreground/70 leading-relaxed">
              Structured differential diagnosis matrices and classical citation
              audits designed as educational decision-support references for
              medical students and practitioners.
            </p>
          </article>

          <article className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-2.5">
            <Globe className="w-6 h-6 text-primary" />
            <h2 className="font-heading text-lg font-bold text-foreground">
              Ayurveda Global Track
            </h2>
            <p className="text-xs sm:text-sm text-foreground/70 leading-relaxed">
              Interactive modules on Dinacharya, Dravyaguna botanicals, and
              traditional foundations presented with scientific context and zero
              exaggerated claims.
            </p>
          </article>
        </section>

        <section className="rounded-2xl border border-surfaceBorder bg-surface p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <ShieldCheck className="w-5 h-5" />
            <span>Operator &amp; Platform Governance</span>
          </div>
          <p className="text-sm text-foreground/75 leading-relaxed">
            {MERCHANT_INFO.brandName} is independently owned and operated by{" "}
            <strong>{MERCHANT_INFO.legalName}</strong> ({MERCHANT_INFO.entityType}).
            All educational materials and clinical references are published
            strictly for academic study and informational purposes and do not
            substitute for licensed medical advice, diagnosis, or treatment.
            ATREYA Med is independent and is not affiliated with, approved by,
            or endorsed by NCISM, any university, or any examination authority.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-surfaceBorder text-xs text-foreground/80">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{MERCHANT_INFO.fullAddress}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <a
                href={`mailto:${MERCHANT_INFO.email}`}
                className="font-semibold hover:text-primary break-all"
              >
                {MERCHANT_INFO.email}
              </a>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <a
                href={MERCHANT_INFO.phoneHref}
                className="font-semibold hover:text-primary"
              >
                {MERCHANT_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/pricing"
            className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primaryHover transition-colors"
          >
            View Plans &amp; Pricing
          </Link>
          <Link
            href="/contact"
            className="rounded-xl border border-surfaceBorder bg-surface px-5 py-3 text-sm font-bold text-foreground hover:border-primary/50 transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
