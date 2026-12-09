"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSessionSummary } from "../context/SessionContext";
import { useTheme } from "next-themes";
import {
  User as UserIcon,
  Menu,
  X,
  Loader2,
  Sparkles,
  Sun,
  Moon,
  Activity,
  Globe,
  Stethoscope,
  LogIn,
  UserPlus,
  Terminal,
} from "lucide-react";
import Logo from "./Logo";
import CinematicIntro, { playBatmanIntroSound } from "./CinematicIntro";

export default function Navbar() {
  const { session, isLoading } = useSessionSummary();
  const user = session.profile;
  const userData = session.profile;
  const isAdmin = !isLoading && session.authenticated && session.role === "admin";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [batmanIntro, setBatmanIntro] = useState<{ sound: HTMLAudioElement | null } | null>(null);
  const batmanButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isLandingPage = pathname === "/";
  const compactLayout = !isLandingPage || !mounted || theme !== "batman";
  const compactLinkClass = "inline-flex min-h-11 items-center rounded-lg px-2 text-foreground/80 transition-colors hover:bg-background hover:text-primaryText xl:px-2.5";
  const compactLink = (...sections: string[]) => {
    const active = !isLandingPage && sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
    return active ? `${compactLinkClass} bg-primary/10 !text-primaryText` : compactLinkClass;
  };

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const sound = batmanIntro?.sound;
    return () => sound?.pause();
  }, [batmanIntro]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMobileMenuOpen]);

  const getLinkStyle = (path: string) => {
    const isActive = pathname === path;
    if (mounted && theme === "batman") {
      return isActive
        ? "text-red-500 font-bold transition-colors"
        : "text-gray-300 hover:text-red-500 transition-colors";
    }
    return isActive
      ? "text-primary font-bold transition-colors"
      : "text-foreground/80 hover:text-primary transition-colors";
  };

  // Triggers the 10-second skippable Batman intro for logged-in users
  const handleBatmanToggle = () => {
    if (theme === "batman") {
      setTheme("dark");
    } else {
      if (!user) {
        router.push(
          `/login?mode=batman&redirect=${encodeURIComponent(pathname)}`
        );
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setTheme("batman");
        setIsMobileMenuOpen(false);
        return;
      }
      // Start playback during the click while the browser still grants user activation.
      setBatmanIntro({ sound: playBatmanIntroSound() });
      setIsMobileMenuOpen(false);
    }
  };

  // Fires either when the 10-second intro completes OR when the user clicks "Skip Intro"
  const handleBatmanIntroComplete = useCallback(() => {
    setTheme("batman");
    setBatmanIntro(null);
    const desktopToggle = batmanButtonRef.current;
    (desktopToggle?.getClientRects().length ? desktopToggle : menuButtonRef.current)?.focus({ preventScroll: true });
  }, [setTheme]);

  return (
    <nav
      aria-label="Main navigation"
      data-site-page={isLandingPage ? undefined : "interior"}
      className={`sticky top-0 left-0 w-full z-50 transition-all duration-300 ${
        compactLayout
          ? "border-b border-surfaceBorder bg-surface/95 backdrop-blur-xl"
          : isLandingPage && !isScrolled && !isMobileMenuOpen
          ? "bg-transparent border-b-transparent py-3"
          : "bg-surface/95 backdrop-blur-xl border-b border-surfaceBorder shadow-sm py-2"
      }`}
    >
      <div className={`site-container-wide flex items-center justify-between ${compactLayout ? "min-h-[3.875rem] gap-3 lg:min-h-[4.25rem] min-[1100px]:grid min-[1100px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[1100px]:justify-items-start" : "min-h-[3.75rem] gap-4"}`}>
        <Logo compact={compactLayout} className={compactLayout ? "h-9 w-9 sm:h-10 sm:w-10" : undefined} />

        {/* =========================================================
            DESKTOP NAV (Hidden strictly on screens smaller than lg)
            ========================================================= */}
        <div className={`hidden items-center text-sm min-[1100px]:flex ${compactLayout ? "gap-1 font-semibold xl:gap-2" : "gap-3 font-medium xl:gap-5"}`}>
          <Link href="/e-books" className={compactLayout ? compactLink("/e-books") : getLinkStyle("/e-books")}>
            E-Books
          </Link>
          <Link href="/dinacharya" className={compactLayout ? compactLink("/dinacharya") : getLinkStyle("/dinacharya")}>
            {compactLayout ? "Dinacharya" : "Dinacharya Palan"}
          </Link>
          <Link href="/blog" aria-current={pathname === "/blog" ? "page" : undefined} className={compactLayout ? compactLink("/blog") : getLinkStyle("/blog")}>
            Blog
          </Link>

          <Link
            href="/atreya"
            className={compactLayout ? compactLink("/atreya") : `flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all duration-300 border ${
              mounted && theme === "batman"
                ? pathname.includes("/atreya")
                  ? "bg-red-950/40 text-red-500 border-red-500/50 shadow-[0_0_10px_rgba(220,38,38,0.2)]"
                  : "bg-[#141414] text-gray-300 border-red-950/60 hover:text-red-500 hover:border-red-500/50 hover:bg-red-950/20"
                : pathname.includes("/atreya")
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                : "bg-surface text-foreground/70 border-surfaceBorder hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/30 shadow-sm"
            }`}
          >
            {!compactLayout && <Globe className="w-3.5 h-3.5" />} Ayurveda Global
          </Link>

          <Link
            href="/interactive-topics"
            className={compactLayout ? compactLink("/interactive-topics") : `flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all duration-300 border ${
              mounted && theme === "batman"
                ? pathname.includes("/interactive-topics")
                  ? "bg-red-950/40 text-red-500 border-red-500/50 shadow-[0_0_10px_rgba(220,38,38,0.2)]"
                  : "bg-[#141414] text-gray-300 border-red-950/60 hover:text-red-500 hover:border-red-500/50 hover:bg-red-950/20"
                : pathname.includes("/interactive-topics")
                ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
                : "bg-surface text-foreground/70 border-surfaceBorder hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/30 shadow-sm"
            }`}
          >
            {!compactLayout && <Activity className="w-3.5 h-3.5" />} Clinical Modules
          </Link>

          <Link
            href="/bams-scholar"
            className={compactLayout ? compactLink("/bams-scholar", "/bams-hub", "/mcq-practice", "/short-notes") : `flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all duration-300 border ${
              mounted && theme === "batman"
                ? pathname.includes("/bams-scholar") ||
                  pathname.includes("/bams-hub") ||
                  pathname.includes("/mcq-practice")
                  ? "bg-red-950/40 text-red-500 border-red-500/50 shadow-[0_0_10px_rgba(220,38,38,0.2)]"
                  : "bg-[#141414] text-gray-300 border-red-950/60 hover:text-red-500 hover:border-red-500/50 hover:bg-red-950/20"
                : pathname.includes("/bams-scholar") ||
                  pathname.includes("/bams-hub") ||
                  pathname.includes("/mcq-practice")
                ? "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/20"
                : "bg-surface text-foreground/70 border-surfaceBorder hover:text-amber-800 dark:hover:text-amber-300 hover:border-amber-500/30 shadow-sm"
            }`}
          >
            {!compactLayout && <Stethoscope className="w-3.5 h-3.5" />} BAMS Hub
          </Link>

          {mounted && (
            <button
              ref={batmanButtonRef}
              onClick={handleBatmanToggle}
              className="relative group flex items-center justify-center p-1.5 transition-transform duration-300 hover:scale-105 cursor-pointer focus:outline-none"
              title={
                theme === "batman" ? "Exit Batman Mode" : "Activate Batman Mode"
              }
              aria-label="Toggle Batman Mode"
            >
              <div className="absolute inset-0 bg-red-600/15 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 100 60"
                className={compactLayout ? "h-[1.375rem] w-9" : "w-[3.5rem] h-[1.75rem] drop-shadow-[0_0_6px_rgba(255,26,26,0.4)]"}
              >
                <path
                  d="M 50 52 Q 42 38 32 42 Q 20 28 5 32 Q 24 16 44 22 L 46 10 L 48 16 L 50 18 L 52 16 L 54 10 L 56 22 Q 76 16 95 32 Q 80 28 68 42 Q 58 38 50 52 Z"
                  fill={theme === "batman" ? "#1a0202" : "#111827"}
                  stroke={theme === "batman" ? "#ff1a1a" : "#D4AF37"}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  className="transition-colors duration-300 group-hover:stroke-red-500"
                />
              </svg>
              <span className="absolute -bottom-4 text-[8px] font-mono tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity text-red-500 font-bold whitespace-nowrap">
                {theme === "batman" ? "Exit Mode" : "Batman Mode"}
              </span>
            </button>
          )}
        </div>

        {/* =========================================================
            RIGHT ACTIONS (Skippable Intro + Mobile Menu + Auth/Theme)
            ========================================================= */}
        <div className={`z-50 flex shrink-0 items-center ${isAdmin ? "gap-2 sm:gap-3" : "gap-3"} ${compactLayout ? "min-[1100px]:justify-self-end" : ""}`}>
          {mounted && batmanIntro && (
            <CinematicIntro
              isActive={true}
              mode="batman"
              onComplete={handleBatmanIntroComplete}
              playSoundOnStart={false}
            />
          )}

          {/* Desktop Theme Toggle */}
          {mounted && theme !== "batman" && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hidden min-[1100px]:flex w-10 h-10 rounded-xl bg-surface border border-surfaceBorder items-center justify-center text-foreground/70 hover:text-primary hover:border-primary/40 transition-all shadow-sm shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-label="Toggle Theme"
            >
              {theme === "light" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          )}

          {isLoading ? (
            <div className="w-9 h-9 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin text-foreground/30" />
            </div>
          ) : user ? (
            <Link href="/profile" className="group hidden sm:block">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-emerald-700 p-0.5 shadow-sm transform group-hover:scale-105 transition-all">
                <div className="w-full h-full rounded-[10px] bg-surface flex items-center justify-center border border-background overflow-hidden">
                  {userData?.photoURL ? (
                    <img
  src={userData.photoURL}
  alt="Profile"
  className="w-full h-full object-cover"
/>
                  ) : (
                    <UserIcon className="w-4 h-4 text-foreground/70" />
                  )}
                </div>
              </div>
            </Link>
          ) : (
            <div className="hidden min-[1100px]:flex items-center gap-2 shrink-0">
              <Link
                href={`/login?redirect=${encodeURIComponent(pathname)}`}
                className={`text-sm font-bold transition-colors px-3 py-2 rounded-lg ${
                  mounted && theme === "batman"
                    ? "text-gray-300 hover:text-red-500 hover:bg-red-500/10"
                    : "text-foreground/80 hover:text-primary hover:bg-surfaceBorder/30"
                }`}
              >
                Login
              </Link>
              <Link
                href={`/signup?redirect=${encodeURIComponent(pathname)}`}
                className="bg-primary text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-primaryHover transition-all shadow-sm hover:shadow-md"
              >
                Sign Up
              </Link>
            </div>
          )}

          {isAdmin && (
            <Link
              href="/admin"
              aria-label="Batcomputer"
              aria-current={pathname === "/admin" ? "page" : undefined}
              title="Batcomputer"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-surfaceBorder bg-surface text-primaryText shadow-sm transition-colors hover:border-primaryText focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary min-[420px]:w-auto min-[420px]:gap-2 min-[420px]:px-3 min-[1100px]:hidden"
            >
              <Terminal className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="hidden text-sm font-bold min-[420px]:inline">Batcomputer</span>
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            ref={menuButtonRef}
            className="min-[1100px]:hidden w-11 h-11 rounded-xl bg-surface border border-surfaceBorder flex items-center justify-center text-foreground/80 hover:text-primary hover:border-primary/40 transition-all shadow-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* =========================================================
          MOBILE SLIDE-DOWN DRAWER
          ========================================================= */}
      {isMobileMenuOpen && <div
        id="mobile-navigation"
        className="min-[1100px]:hidden absolute top-full left-0 w-full max-h-[85vh] bg-surface border-b border-t border-surfaceBorder shadow-2xl overflow-y-auto"
      >
        <div className="flex flex-col px-6 py-6 space-y-2 font-medium text-base">
          {isAdmin && (
            <Link
              href="/admin"
              aria-current={pathname === "/admin" ? "page" : undefined}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-lg bg-background px-3 font-bold text-primaryText hover:underline"
            >
              <Terminal className="h-5 w-5" aria-hidden="true" /> Batcomputer
            </Link>
          )}
          <Link
            href="/e-books"
            className={`py-3 font-bold ${getLinkStyle("/e-books")}`}
          >
            E-Books
          </Link>
          <Link
            href="/dinacharya"
            className={`py-3 font-bold ${getLinkStyle("/dinacharya")}`}
          >
            Dinacharya Palan
          </Link>
          <Link href="/blog" aria-current={pathname === "/blog" ? "page" : undefined} className={`py-3 font-bold ${getLinkStyle("/blog")}`}>
            Blog
          </Link>

          <Link
            href="/atreya"
            className="flex items-center gap-2.5 py-3 font-bold text-emerald-600 dark:text-emerald-400"
          >
            <Globe className="w-5 h-5" /> Ayurveda Global
          </Link>
          <Link
            href="/interactive-topics"
            className="flex items-center gap-2.5 py-3 font-bold text-indigo-600 dark:text-indigo-400"
          >
            <Activity className="w-5 h-5" /> Clinical Modules
          </Link>
          <Link
            href="/bams-scholar"
            className="flex items-center gap-2.5 py-3 font-bold text-amber-800 dark:text-amber-300"
          >
            <Stethoscope className="w-5 h-5" /> BAMS Scholar Hub
          </Link>
          <Link
            href="/bams-hub"
            className="flex items-center gap-2.5 py-3 font-bold text-amber-700 dark:text-amber-400"
          >
            <Sparkles className="w-5 h-5" /> BAMS 2nd Prof Command Center
          </Link>

          {/* Mobile Preferences Section */}
          <div className="pt-6 mt-4 border-t border-surfaceBorder space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-foreground/50 mb-2">
              Preferences
            </p>

            <div className="flex items-center justify-between">
              <span
                className={`text-sm font-bold ${
                  theme === "batman" ? "text-gray-300" : ""
                }`}
              >
                Dark/Light Theme
              </span>
              {mounted && (
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="w-10 h-10 rounded-xl bg-background border border-surfaceBorder flex items-center justify-center text-foreground cursor-pointer shadow-sm"
                >
                  {theme === "light" ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span
                className={`text-sm font-bold ${
                  theme === "batman" ? "text-gray-300" : ""
                }`}
              >
                Batman Mode
              </span>
              {mounted && (
                <button
                  onClick={handleBatmanToggle}
                  aria-label="Toggle Batman Mode"
                  className="flex items-center justify-center p-1.5 cursor-pointer bg-background rounded-xl border border-surfaceBorder shadow-sm"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 100 60"
                    className="w-12 h-6"
                  >
                    <path
                      d="M 50 52 Q 42 38 32 42 Q 20 28 5 32 Q 24 16 44 22 L 46 10 L 48 16 L 50 18 L 52 16 L 54 10 L 56 22 Q 76 16 95 32 Q 80 28 68 42 Q 58 38 50 52 Z"
                      fill={theme === "batman" ? "#1a0202" : "#111827"}
                      stroke={theme === "batman" ? "#ff1a1a" : "#D4AF37"}
                      strokeWidth="1.8"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Auth Section */}
          {!isLoading && !user && (
            <div className="pt-6 mt-4 border-t border-surfaceBorder flex flex-col gap-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-foreground/50 mb-1">
                Account
              </p>
              <Link
                href="/pricing"
                className="w-full py-3.5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-center font-bold text-sm text-amber-900 dark:text-amber-200 hover:bg-amber-500/15 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Upgrade to Pro
              </Link>
              <Link
                href={`/login?redirect=${encodeURIComponent(pathname)}`}
                className="w-full py-3.5 rounded-xl border border-surfaceBorder bg-surface text-center font-bold text-sm hover:bg-surfaceBorder/30 flex items-center justify-center gap-2 shadow-sm"
              >
                <LogIn className="w-4 h-4" /> Login to Account
              </Link>
              <Link
                href={`/signup?redirect=${encodeURIComponent(pathname)}`}
                className="w-full py-3.5 rounded-xl bg-primary text-white text-center font-bold text-sm shadow-md flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" /> Create Free Account
              </Link>
            </div>
          )}

          {/* Mobile Profile Link */}
          {!isLoading && user && (
            <div className="pt-6 mt-4 border-t border-surfaceBorder">
              <Link
                href="/profile"
                className="w-full py-3.5 rounded-xl bg-background border border-surfaceBorder text-center font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
              >
                <UserIcon className="w-4 h-4" /> View My Profile
              </Link>
            </div>
          )}
        </div>
      </div>}
    </nav>
  );
}
