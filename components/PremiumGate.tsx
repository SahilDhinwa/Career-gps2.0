"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  ArrowRight,
  Check,
  Crown,
  Loader2,
  Lock,
  LogIn,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { trackProductEvent } from "../lib/analytics/client";

interface PremiumGateProps {
  title?: string;
  subtitle?: string;
  category?: string;
  children: React.ReactNode;
}

const PRO_HIGHLIGHTS = [
  "Full curriculum-mapped handwritten notebooks across subjects",
  "Solved university PYQ keys & chapter-wise MCQ banks",
  "Clinical Diagnosis Hub differential reference sheets",
  "Instant UPI activation · One-time pass, no auto-debit",
];

export default function PremiumGate({
  title = "Unlock BAMS Scholar Pro",
  subtitle = "This module is part of the ATREYA Med Pro study vault. Activate a pass to continue reading without limits.",
  category = "ATREYA Scholar Pro",
  children,
}: PremiumGateProps) {
  const pathname = usePathname();
  const { user, isPremium, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading && !isPremium) trackProductEvent({ name: "paywall_view", route: pathname || undefined });
  }, [isLoading, isPremium, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4 text-foreground/70">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <p className="text-xs font-bold uppercase tracking-wider">
          Verifying Scholar Access...
        </p>
      </div>
    );
  }

  if (isPremium) {
    return <>{children}</>;
  }

  const loginUrl = `/account/login?redirect=${encodeURIComponent(
    pathname || "/pricing"
  )}`;

  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-xl rounded-2xl border border-surfaceBorder bg-surface p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Crown className="w-3.5 h-3.5" />
            {category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground/55">
            <Lock className="w-3.5 h-3.5" />
            Pro Access
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground">
            {title}
          </h1>
          <p className="text-sm text-foreground/75 leading-relaxed">
            {subtitle}
          </p>
        </div>

        <ul className="space-y-2.5 rounded-xl border border-surfaceBorder bg-background/70 p-4 text-xs sm:text-sm text-foreground/80">
          {PRO_HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Link
            href="/pricing"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-primaryHover transition-colors"
          >
            <span>View Passes (From ₹199)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {!user && (
            <Link
              href={loginUrl}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-surfaceBorder bg-background px-5 py-3.5 text-sm font-bold text-foreground hover:border-primary/50 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        <p className="text-[11px] text-center text-foreground/55">
          Chapter 1 notes and starter MCQs remain free forever across ATREYA Med.
        </p>
      </div>
    </section>
  );
}
