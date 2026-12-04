"use client";

import Link from "next/link";
import {
  Mail,
  MapPin,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Clock,
} from "lucide-react";
import Logo from "./Logo";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MERCHANT_INFO } from "../lib/legal/merchant";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isBatman = mounted && theme === "batman";

  const defaultMessage = encodeURIComponent(
    "Hi Sahil, I have a question regarding ATREYA Med!"
  );
  const whatsappUrl = `https://wa.me/${MERCHANT_INFO.whatsappNumber}?text=${defaultMessage}`;

  const linkStyle = isBatman
    ? "text-gray-300 hover:text-red-500"
    : "text-foreground/70 hover:text-primary";

  return (
    <footer className="bg-surface/80 backdrop-blur-md border-t border-surfaceBorder transition-colors duration-300 relative z-20">
      <div className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-6 lg:gap-10 mb-12">
          {/* BRAND COLUMN */}
          <div className="md:col-span-5 lg:col-span-4">
            <div className="mb-5">
              <Logo />
            </div>

            <p
              className={`text-xs font-bold uppercase tracking-widest mb-2 transition-colors ${
                isBatman ? "text-red-500" : "text-primary"
              }`}
            >
              {MERCHANT_INFO.brandTagline}
            </p>

            <p
              className={`font-medium leading-relaxed mb-6 text-sm transition-colors ${
                isBatman ? "text-gray-300" : "text-foreground/70"
              }`}
            >
              Bridging classical Samhita wisdom with modern clinical technology.
              Equipped with curriculum-mapped study notes, quizzes, and
              educational Dinacharya tools for BAMS scholars and global learners.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-success/10 border border-success/20 text-successText text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 fill-current" /> Swasthasya
              Swasthya Rakshanam
            </div>
          </div>

          {/* CLINICAL MODULES */}
          <div className="md:col-span-3 lg:col-span-3 flex flex-col md:mx-auto">
            <h3
              className={`font-heading font-bold mb-5 text-lg transition-colors ${
                isBatman ? "text-gray-100" : "text-foreground"
              }`}
            >
              Clinical Modules
            </h3>
            <ul className="space-y-3 text-sm font-medium">
              <li>
                <Link
                  href="/short-notes"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-5 group-hover:ml-0 transition-all" />
                  BAMS Handwritten Notes
                </Link>
              </li>
              <li>
                <Link
                  href="/short-notes/swasth-vritta"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-5 group-hover:ml-0 transition-all" />
                  Swasthavritta &amp; Yoga Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/dinacharya"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-5 group-hover:ml-0 transition-all" />
                  Dinacharya &amp; Agni Analyzer
                </Link>
              </li>
              <li>
                <Link
                  href="/accessibility"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-5 group-hover:ml-0 transition-all" />
                  Accessibility
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-5 group-hover:ml-0 transition-all" />
                  Plans &amp; Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* DEDICATED CONTACT & SUPPORT HUB */}
          <div className="md:col-span-4 lg:col-span-5">
            <h3
              className={`font-heading font-bold mb-5 text-lg transition-colors ${
                isBatman ? "text-gray-100" : "text-foreground"
              }`}
            >
              Academic &amp; Tech Support
            </h3>
            <ul className="space-y-4 text-sm font-medium">
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#25D366]/10 flex items-center justify-center shrink-0 border border-[#25D366]/20">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                </div>
                <div>
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${
                      isBatman ? "text-gray-400" : "text-foreground/50"
                    }`}
                  >
                    Direct WhatsApp &amp; Phone
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-bold transition-colors flex items-center gap-1 group ${
                      isBatman
                        ? "text-gray-100 hover:text-[#25D366]"
                        : "text-foreground hover:text-[#25D366]"
                    }`}
                  >
                    {MERCHANT_INFO.phoneDisplay}
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                    isBatman
                      ? "bg-red-950/40 border-red-900/50"
                      : "bg-primary/10 border-primary/20"
                  }`}
                >
                  <Mail
                    className={`w-4 h-4 ${
                      isBatman ? "text-red-500" : "text-primary"
                    }`}
                  />
                </div>
                <div>
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${
                      isBatman ? "text-gray-400" : "text-foreground/50"
                    }`}
                  >
                    Support &amp; Inquiries
                  </p>
                  <a
                    href={`mailto:${MERCHANT_INFO.email}`}
                    className={`font-bold transition-colors break-all ${
                      isBatman
                        ? "text-gray-100 hover:text-red-500"
                        : "text-foreground hover:text-primary"
                    }`}
                  >
                    {MERCHANT_INFO.email}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                    isBatman
                      ? "bg-red-950/40 border-red-900/50"
                      : "bg-primary/10 border-primary/20"
                  }`}
                >
                  <MapPin
                    className={`w-4 h-4 ${
                      isBatman ? "text-red-500" : "text-primary"
                    }`}
                  />
                </div>
                <div>
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${
                      isBatman ? "text-gray-400" : "text-foreground/50"
                    }`}
                  >
                    Operated By {MERCHANT_INFO.legalName}
                  </p>
                  <Link
                    href="/contact"
                    className={`text-xs leading-relaxed block transition-colors ${linkStyle}`}
                  >
                    {MERCHANT_INFO.fullAddress}
                  </Link>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                    isBatman
                      ? "bg-red-950/40 border-red-900/50"
                      : "bg-primary/10 border-primary/20"
                  }`}
                >
                  <Clock
                    className={`w-4 h-4 ${
                      isBatman ? "text-red-500" : "text-primary"
                    }`}
                  />
                </div>
                <div>
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${
                      isBatman ? "text-gray-400" : "text-foreground/50"
                    }`}
                  >
                    Support Hours
                  </p>
                  <p
                    className={`text-xs ${
                      isBatman ? "text-gray-300" : "text-foreground/75"
                    }`}
                  >
                    {MERCHANT_INFO.supportHours}
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM LEGAL / COMPLIANCE BAR */}
        <div
          className={`pt-8 border-t border-surfaceBorder flex flex-col lg:flex-row items-center justify-between gap-4 text-xs font-medium transition-colors ${
            isBatman ? "text-gray-400" : "text-foreground/60"
          }`}
        >
          <p className="text-center lg:text-left">
            © {currentYear} {MERCHANT_INFO.brandName} · Operated by{" "}
            {MERCHANT_INFO.legalName}. Independent educational service; not
            affiliated with or endorsed by NCISM or any university.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link
              href="/accessibility"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              Accessibility
            </Link>
            <Link
              href="/about"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              About Us
            </Link>
            <Link
              href="/pricing"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              Pricing
            </Link>
            <Link
              href="/contact"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              Contact Us
            </Link>
            <Link
              href="/privacy-policy"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/refund-policy"
              className={`transition-colors ${
                isBatman ? "hover:text-gray-100" : "hover:text-foreground"
              }`}
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
