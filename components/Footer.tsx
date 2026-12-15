"use client";

import Link from "next/link";
import { Mail, MapPin, Sparkles, Clock } from "lucide-react";
import Logo from "./Logo";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MERCHANT_INFO } from "../lib/legal/merchant";

const SOCIAL_LINKS = {
  telegram: "https://t.me/hemakshchoudhary",
  x: "https://x.com/ayuratreya",
  instagram: "https://www.instagram.com/sahil.kumar10",
  // linkedin: "https://www.linkedin.com/in/your-profile",
} as const;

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

  const socialBtnBase = `inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 ${
    isBatman
      ? "border-red-900/50 bg-red-950/30 text-gray-200 hover:border-red-500 hover:bg-red-950/60 hover:text-red-400"
      : "border-surfaceBorder bg-background text-foreground/75 hover:-translate-y-0.5 shadow-sm"
  }`;

  return (
    <footer className="bg-surface/80 backdrop-blur-md border-t border-surfaceBorder transition-colors duration-300 relative z-20">
      <div className="site-container py-[clamp(3.5rem,7vw,5.5rem)]">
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

            {/* SOCIAL SYMBOLS */}
            <div
              aria-label="Social media links"
              className="mt-5 flex flex-wrap items-center gap-2.5"
            >
              <a
                href={SOCIAL_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                title="Telegram"
                className={`${socialBtnBase} ${
                  !isBatman
                    ? "hover:border-[#26A5E4]/50 hover:text-[#26A5E4]"
                    : ""
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M20.665 3.717l-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z" />
                </svg>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className={`${socialBtnBase} ${
                  !isBatman
                    ? "hover:border-[#25D366]/50 hover:text-[#25D366]"
                    : ""
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391a9.92 9.92 0 0 0 4.75 1.219c5.516 0 9.969-4.453 9.969-9.984 0-5.516-4.453-9.969-9.969-9.969zm5.828 14.078c-.25.703-1.453 1.344-2.016 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.328-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.312.625-.391.828-.391.203 0 .406 0 .594.016.188.016.453-.078.703.531.266.625.891 2.172.969 2.328.078.156.125.344.031.547-.094.203-.156.344-.312.516-.156.172-.328.391-.469.531-.156.156-.328.328-.141.641.188.312.828 1.375 1.781 2.219 1.234 1.094 2.266 1.438 2.578 1.594.312.156.5.141.688-.078.188-.219.797-.938 1.016-1.25.219-.312.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.812-.172 1.516z" />
                </svg>
              </a>

              <a
                href={SOCIAL_LINKS.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                title="X (Twitter)"
                className={`${socialBtnBase} ${
                  !isBatman ? "hover:border-foreground/50 hover:text-foreground" : ""
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[16px] w-[16px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className={`${socialBtnBase} ${
                  !isBatman
                    ? "hover:border-[#E4405F]/50 hover:text-[#E4405F]"
                    : ""
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>

              {/* Uncomment once LinkedIn URL is added in SOCIAL_LINKS above
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className={`${socialBtnBase} ${
                  !isBatman
                    ? "hover:border-[#0A66C2]/50 hover:text-[#0A66C2]"
                    : ""
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] fill-current"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              */}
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
                  BAMS Handwritten Notes
                </Link>
              </li>
              <li>
                <Link
                  href="/short-notes/swasth-vritta"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  Swasthavritta &amp; Yoga Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/dinacharya"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  Dinacharya &amp; Agni Analyzer
                </Link>
              </li>
              <li>
                <Link
                  href="/accessibility"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
                  Accessibility
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className={`flex items-center gap-2 group transition-colors ${linkStyle}`}
                >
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
                  <a
                    href={MERCHANT_INFO.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-xs leading-relaxed block transition-colors ${linkStyle}`}
                  >
                    {MERCHANT_INFO.fullAddress}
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
