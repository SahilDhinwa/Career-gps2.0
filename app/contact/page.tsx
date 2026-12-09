import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

export const metadata: Metadata = {
  title: "Contact Us | ATREYA Med",
  description:
    "Official contact details, physical address, and support hours for ATREYA Med (operated by Sahil Dhinwa).",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const whatsappHref = `https://wa.me/${MERCHANT_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Hello ATREYA Med Support, I need assistance with my account or order."
  )}`;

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

        <header className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
            Official Support &amp; Grievance Desk
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground">
            Contact {MERCHANT_INFO.brandName}
          </h1>
          <p className="text-sm sm:text-base text-foreground/75 max-w-2xl">
            Reach out for academic queries, technical access help, billing
            questions, or refund requests. We respond to all inquiries within 1
            business day during support hours.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <UserCheck className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Registered Legal Name
            </h2>
            <p className="text-sm font-bold text-foreground">
              {MERCHANT_INFO.legalName}
            </p>
            <p className="text-xs text-foreground/65">
              Operating Trade Name: {MERCHANT_INFO.brandName} (
              {MERCHANT_INFO.entityType})
            </p>
          </div>

          <div className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Registered Office Address
            </h2>
            <p className="text-sm text-foreground/85 leading-relaxed">
              {MERCHANT_INFO.addressLine1}
              <br />
              {MERCHANT_INFO.addressLine2}
            </p>
            <a href={MERCHANT_INFO.mapsHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primaryText underline underline-offset-4">
              Get directions on Google Maps <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Email Support
            </h2>
            <a
              href={`mailto:${MERCHANT_INFO.email}`}
              className="block text-sm font-bold text-primary hover:underline break-all"
            >
              {MERCHANT_INFO.email}
            </a>
            <p className="text-xs text-foreground/65">
              For billing or refund issues, include your registered account
              email and Razorpay Payment ID.
            </p>
          </div>

          <div className="rounded-2xl border border-surfaceBorder bg-surface p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Phone className="w-5 h-5" />
            </div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Phone &amp; WhatsApp Support
            </h2>
            <a
              href={MERCHANT_INFO.phoneHref}
              className="block text-sm font-bold text-foreground hover:text-primary"
            >
              {MERCHANT_INFO.phoneDisplay}
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#25D366]/15 border border-[#25D366]/30 px-3 py-2 text-xs font-bold text-[#1a9e4b] dark:text-[#25D366] hover:bg-[#25D366]/25 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>
        </section>

        <section className="rounded-2xl border border-surfaceBorder bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h2 className="font-bold text-sm text-foreground">
                Support Hours
              </h2>
              <p className="text-xs sm:text-sm text-foreground/75 mt-0.5">
                {MERCHANT_INFO.supportHours} (Closed Sundays &amp; Public
                Holidays)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-foreground/70">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Grievance Officer: {MERCHANT_INFO.legalName}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
