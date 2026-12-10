"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import { ref, uploadBytes } from "firebase/storage";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Brain,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Crosshair,
  Crown,
  FlaskConical,
  GraduationCap,
  LibraryBig,
  Lock,
  LogOut,
  Moon,
  Receipt,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Terminal,
  Unlock,
  UserRound,
} from "lucide-react";

import { storage } from "../../lib/firebase";
import { logout } from "../../lib/auth/logout";
import { useAuth } from "../../context/AuthContext";
import PremiumPaymentButton from "../../components/PremiumPaymentButton";
import AccountNotifications from "../../components/AccountNotifications";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 250;
const PROFILE_SHELL = "site-container-wide py-[clamp(1.25rem,2.8vw,2.75rem)]";
const PROFILE_PANEL = "rounded-xl border border-surfaceBorder bg-surface/90 p-4 shadow-sm sm:p-5 xl:p-6";
const ACCOUNT_ACTION = "flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-2.5 py-2.5 text-center text-sm font-bold leading-tight transition-colors";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const LEARNING_MODULES = [
  {
    id: "bams",
    title: "BAMS Learning Hub",
    description:
      "Explore your Ayurveda learning environment, academic resources, and subject materials.",
    href: "/bams-hub",
    icon: GraduationCap,
    tag: "ACADEMIC",
  },
  {
    id: "diagnosis",
    title: "Clinical Diagnosis Hub",
    description:
      "Run credential-gated diagnostic research and resolve patient outcomes.",
    href: "/diagnosis-hub",
    icon: Stethoscope,
    tag: "CLINICAL",
  },
  {
    id: "science",
    title: "Science Vault",
    description:
      "Explore scientific concepts and the research-oriented side of Ayurveda.",
    href: "/atreya/science-vault",
    icon: FlaskConical,
    tag: "RESEARCH",
  },
  {
    id: "daily-regimen",
    title: "Daily Regimen",
    description:
      "Explore Dinacharya and its classical foundations.",
    href: "/dinacharya",
    icon: BookOpen,
    tag: "AYURVEDA",
  },
] as const;

const RESOURCE_MODULES = [
  {
    title: "Study Resources",
    description:
      "Browse educational materials available in the BAMS Hub.",
    href: "/bams-hub",
    icon: LibraryBig,
  },
  {
    title: "Clinical Learning",
    description:
      "Open the verified clinician research workspace.",
    href: "/diagnosis-hub",
    icon: ClipboardList,
  },
  {
    title: "Gut–Brain Pharmacology",
    description:
      "Explore the relationship between traditional knowledge and modern science.",
    href: "/atreya/gut-brain-pharmacology",
    icon: Brain,
  },
] as const;

const OPERATIVES = [
  {
    id: "apex",
    name: "Apex Knight",
    role: "TIER IV // COMMAND",
    directive:
      "Administrator command or premium ATREYA learning vault.",
    actionLabel: "ACCESS COMMAND",
    icon: Terminal,
  },
  {
    id: "clinical",
    name: "Clinical Operative",
    role: "TIER III // CLINICAL",
    directive:
      "Credential-gated diagnostic research and outcome validation.",
    actionLabel: "OPEN DIAGNOSIS",
    icon: Stethoscope,
  },
  {
    id: "scholar",
    name: "Ayurveda Scholar",
    role: "TIER II // ACADEMIC",
    directive:
      "BAMS academic learning and educational exploration.",
    actionLabel: "ENTER BAMS HUB",
    icon: GraduationCap,
  },
  {
    id: "research",
    name: "Research Initiate",
    role: "TIER I // DISCOVERY",
    directive:
      "Explore scientific knowledge and interdisciplinary learning.",
    actionLabel: "EXPLORE SCIENCE",
    icon: FlaskConical,
  },
] as const;

function formatPassDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDaysRemaining(
  expiresAt: Date | null
): number | null {
  if (!expiresAt) return null;

  const diffMs = expiresAt.getTime() - Date.now();
  if (diffMs <= 0) return 0;

  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function getCompressedImage(file: File): Promise<{
  blob: Blob;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    const cleanup = () => URL.revokeObjectURL(objectUrl);

    image.onerror = () => {
      cleanup();
      reject(new Error("Unable to decode image."));
    };

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvas is unavailable.");
        }

        const scale = Math.min(
          1,
          MAX_IMAGE_DIMENSION / image.naturalWidth,
          MAX_IMAGE_DIMENSION / image.naturalHeight
        );

        canvas.width = Math.max(
          1,
          Math.round(image.naturalWidth * scale)
        );

        canvas.height = Math.max(
          1,
          Math.round(image.naturalHeight * scale)
        );

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        canvas.toBlob((blob) => {
          cleanup();
          if (!blob) {
            reject(new Error("Unable to compress image."));
            return;
          }
          resolve({ blob, width: canvas.width, height: canvas.height });
        }, "image/jpeg", 0.72);
      } catch (error) {
        cleanup();
        reject(error);
      }
    };

    image.src = objectUrl;
  });
}

export default function UserProfile() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const {
    user,
    userData,
    isPremium,
    premiumPlanName,
    premiumExpiresAt,
    isLoading,
    refreshUserData,
  } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [isVerifiedAdmin, setIsVerifiedAdmin] =
    useState(false);
  const [profilePic, setProfilePic] =
    useState<string | null>(null);
  const [isUploading, setIsUploading] =
    useState(false);
  const [isLoggingOut, setIsLoggingOut] =
    useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedOperative, setSelectedOperative] =
    useState("apex");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isLoading && !user && !isLoggingOut) {
      router.replace(
        "/account/login?redirect=%2Fprofile"
      );
    }
  }, [isLoading, user, isLoggingOut, router]);

  useEffect(() => {
    if (!user) {
      setProfilePic(null);
      return;
    }

    setProfilePic(
      userData?.photoURL || user.photoURL || null
    );
  }, [user, userData]);

  useEffect(() => {
    if (!user?.uid || isLoading) {
      setIsVerifiedAdmin(false);
      return;
    }

    const controller = new AbortController();

    const verifyAdmin = async () => {
      setIsVerifiedAdmin(false);

      try {
        const response = await fetch(
          "/api/admin/session",
          {
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) return;

        const result: unknown = await response.json();

        if (
          !controller.signal.aborted &&
          result !== null &&
          typeof result === "object" &&
          "authenticated" in result &&
          "admin" in result &&
          result.authenticated === true &&
          result.admin === true
        ) {
          setIsVerifiedAdmin(true);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(
            "Admin verification failed:",
            error
          );
        }
      }
    };

    void verifyAdmin();

    return () => controller.abort();
  }, [user?.uid, isLoading]);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setIsVerifiedAdmin(false);

    try {
      await logout();
      setTheme("dark");
      router.replace("/account/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setStatusMessage({ type: "error", text: "Unable to sign out. Please try again." });
      setIsLoggingOut(false);
    }
  };

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || !user || isUploading) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setStatusMessage({ type: "error", text: "Select a JPEG, PNG, or WebP image." });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setStatusMessage({ type: "error", text: "Image must be smaller than 2 MB." });
      return;
    }

    setIsUploading(true);

    try {
      const compressed = await getCompressedImage(file);

      if (compressed.blob.size > 500_000) {
        throw new Error("Compressed image is too large.");
      }

      const objectPath = `profile-images/${user.uid}/avatar.jpg`;
      await uploadBytes(ref(storage, objectPath), compressed.blob, {
        contentType: "image/jpeg",
        cacheControl: "private,max-age=300",
      });
      const metadataResponse = await fetch("/api/profile", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "profile_image",
          objectPath,
          width: compressed.width,
          height: compressed.height,
          contentType: "image/jpeg",
        }),
      });
      if (!metadataResponse.ok) throw new Error("Unable to save image metadata.");
      const metadata = await metadataResponse.json() as { photoURL: string };
      setProfilePic(metadata.photoURL);
      setStatusMessage({ type: "success", text: "Profile picture updated." });

      try {
        await refreshUserData?.();
      } catch (error) {
        console.warn("Profile refresh pending:", error);
      }
    } catch (error) {
      console.error("Image upload failed:", error);
      setStatusMessage({ type: "error", text: "Unable to save the profile picture." });
    } finally {
      setIsUploading(false);
    }
  };

  const isBatman = mounted && theme === "batman";

  const daysRemaining = getDaysRemaining(
    premiumExpiresAt
  );

  const hasExpiredPass =
    !isPremium &&
    premiumExpiresAt !== null &&
    daysRemaining === 0;

  const isExpiringSoon =
    isPremium &&
    daysRemaining !== null &&
    daysRemaining > 0 &&
    daysRemaining <= 7;

  const lastPaymentId =
    typeof userData?.lastPaymentId === "string" &&
    userData.lastPaymentId.trim()
      ? userData.lastPaymentId.trim()
      : null;

  const activeOperative =
    OPERATIVES.find(
      (item) => item.id === selectedOperative
    ) || OPERATIVES[0];

  const apexUnlocked = isVerifiedAdmin || isPremium;

  const activeRoute =
    selectedOperative === "apex"
      ? isVerifiedAdmin
        ? "/admin"
        : "/bams-scholar"
      : selectedOperative === "clinical"
        ? "/diagnosis-hub"
        : selectedOperative === "scholar"
          ? "/bams-hub"
          : "/atreya/science-vault";

  const activeUnlocked =
    selectedOperative !== "apex" || apexUnlocked;

  if (isLoading || (!user && !isLoggingOut)) {
    return (
      <div data-page-main="" className="min-h-screen bg-background">
        <div className={`${PROFILE_SHELL} animate-pulse space-y-5`}>
          <div className="h-40 rounded-xl bg-surface/70" />
          <div className="h-80 rounded-xl bg-surface/70" />
        </div>
      </div>
    );
  }

  return (
    <div data-page-main=""
      className={`relative min-h-screen overflow-hidden ${
        isBatman ? "bg-transparent" : "bg-background"
      }`}
    >
      <style>{`
        .atreya-profile-pattern {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          background-image:
            radial-gradient(circle at 15% 15%, rgba(180,83,9,.08), transparent 35%),
            radial-gradient(circle at 85% 85%, rgba(212,175,55,.07), transparent 40%);
        }
      `}</style>

      {!isBatman && (
        <div className="atreya-profile-pattern" />
      )}

      <div className={`${PROFILE_SHELL} relative z-10 [--page-display-size:clamp(1.625rem,3vw,2.25rem)]`}>
        {statusMessage && (
          <div role={statusMessage.type === "error" ? "alert" : "status"} className={`mb-6 rounded-xl border p-4 text-sm font-semibold ${statusMessage.type === "error" ? "border-red-700/40 bg-red-950/10 text-red-600 dark:text-red-300" : "border-emerald-700/40 bg-emerald-950/10 text-successText"}`}>
            {statusMessage.text}
          </div>
        )}
        <AccountNotifications />
        {/* PROFILE HEADER */}
        <section className={`${PROFILE_PANEL} mb-5 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-6`}>
          <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:gap-4 sm:text-left">
            <div className="relative shrink-0">
              <button
                type="button"
                disabled={isUploading}
                onClick={() =>
                  fileInputRef.current?.click()
                }
                aria-label="Change profile picture"
                className="group relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-surface bg-background shadow-md disabled:opacity-50 lg:h-20 lg:w-20"
              >
                {profilePic ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profilePic}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-8 w-8 text-foreground/30 lg:h-9 lg:w-9" />
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-6 w-6 text-white" />
                </div>
              </button>

              <button
                type="button"
                disabled={isUploading}
                onClick={() =>
                  fileInputRef.current?.click()
                }
                aria-label="Upload profile picture"
                className="absolute -bottom-1 -right-1 rounded-full bg-primary p-2 text-white shadow-md"
              >
                <Camera size={15} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-primaryText">
                ATREYA MED SCHOLAR PROFILE
              </p>

              <h1 className="font-heading font-bold text-foreground">
                {userData?.displayName ||
                  user?.displayName ||
                  "ATREYA Scholar"}
              </h1>

              <p className="mt-1 text-sm text-foreground/70 [overflow-wrap:anywhere]">
                {user?.email}
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-2 rounded-sm border border-surfaceBorder bg-background/50 px-3 py-1.5 text-xs font-bold text-foreground/70">
                  <ShieldCheck size={14} />
                  Scholar Account
                </span>

                {isPremium ? (
                  <span className="inline-flex items-center gap-2 rounded-sm border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500">
                    <Crown size={14} />
                    {premiumPlanName || "Pro Active"}
                  </span>
                ) : hasExpiredPass ? (
                  <span className="inline-flex items-center gap-2 rounded-sm border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-500">
                    <AlertTriangle size={14} />
                    Pass Expired
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-2.5">
            {isVerifiedAdmin && (
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className={`${ACCOUNT_ACTION} border border-red-800/30 bg-red-900/10 text-red-700 hover:bg-red-900/20 dark:text-red-300 [.batman_&]:text-red-300`}
              >
                <Terminal size={16} className="shrink-0" />
                Batcomputer
              </button>
            )}

            {mounted && (
              <button
                type="button"
                onClick={() =>
                  setTheme(
                    theme === "dark" ? "light" : "dark"
                  )
                }
                className={`${ACCOUNT_ACTION} border border-surfaceBorder bg-background/40 text-foreground hover:bg-foreground/5`}
              >
                {theme === "dark" ? (
                  <Sun size={16} className="shrink-0" />
                ) : (
                  <Moon size={16} className="shrink-0" />
                )}
                {theme === "dark"
                  ? "Light Mode"
                  : "Dark Mode"}
              </button>
            )}

            {!isPremium && (
              <Link
                href="/pricing"
                className={`${ACCOUNT_ACTION} bg-primary text-white hover:bg-primaryHover`}
              >
                <Sparkles size={16} className="shrink-0" />
                {hasExpiredPass
                  ? "Renew Pro Pass"
                  : "Upgrade to Pro"}
              </Link>
            )}

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className={`${ACCOUNT_ACTION} border border-surfaceBorder bg-background/40 text-foreground hover:border-red-500/30 hover:text-red-500 disabled:opacity-50`}
            >
              <LogOut size={16} className="shrink-0" />
              {isLoggingOut
                ? "Signing Out..."
                : "Sign Out"}
            </button>
          </div>
        </section>

        {(userData?.audience === "doctor" || userData?.audience === "intern") && (
          <section
            className={`${PROFILE_PANEL} mb-5`}
            aria-labelledby="clinical-access-heading"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                  Professional access
                </p>
                <h2
                  id="clinical-access-heading"
                  className="mt-1 font-heading text-xl font-bold text-foreground"
                >
                  {userData.audience === "doctor"
                    ? "Doctor credential"
                    : "Intern credential"}
                </h2>
                <p className="mt-2 text-sm text-foreground/70">
                  Status:{" "}
                  <span className="font-bold capitalize text-foreground">
                    {userData.credentialVerification?.status || "pending"}
                  </span>
                  {userData.audience === "intern"
                    ? " · supervised research access only"
                    : ""}
                </p>
                {userData.credentialVerification?.status === "verified" && (
                  <p className="mt-1 text-xs text-foreground/60">
                    Research authorization:{" "}
                    <strong className="text-foreground">
                      {userData.researchAuthorization?.status || "required"}
                    </strong>
                    {userData.researchAuthorization?.validUntil
                      ? ` · valid through ${userData.researchAuthorization.validUntil}`
                      : ""}
                  </p>
                )}
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-foreground/60">
                  Patient records use coded references. The research candidate
                  never replaces examination, independent testing, treatment
                  decisions or emergency escalation.
                </p>
              </div>
              <Link
                href="/diagnosis-hub"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primaryHover"
              >
                Open research workspace
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>
        )}

        {/* BATMAN OPERATIVE MATRIX */}
        {isBatman && (
          <section className="mb-5 rounded-xl border border-white/10 border-l-4 border-l-red-500 bg-[#1c1d22]/95 p-4 shadow-sm sm:p-5 xl:p-6">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs font-bold tracking-[0.2em] text-red-400">
              <Crosshair size={16} />
              ATREYA OPERATIVE MATRIX
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {OPERATIVES.map((operative) => {
                const Icon = operative.icon;
                const selected =
                  selectedOperative === operative.id;

                return (
                  <button
                    key={operative.id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={operative.name}
                    onClick={() =>
                      setSelectedOperative(operative.id)
                    }
                    className={`flex min-w-0 flex-col items-center gap-2 rounded-lg border p-2 transition sm:p-3 ${
                      selected
                        ? "border-red-500/40 bg-red-500/10"
                        : "border-white/5 bg-black/20 hover:border-white/20"
                    }`}
                  >
                    <Icon
                      className={`h-7 w-7 sm:h-9 sm:w-9 ${
                        selected
                          ? "text-red-400"
                          : "text-zinc-500"
                      }`}
                    />

                    <div className="h-1.5 w-full rounded-full bg-black">
                      <div
                        className="h-full rounded-full bg-red-500"
                        style={{
                          width:
                            operative.id === "apex"
                              ? apexUnlocked
                                ? "100%"
                                : "20%"
                              : "100%",
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-mono text-sm font-bold uppercase text-white">
                  {activeOperative.name}
                </h2>

                <p className="mt-1 font-mono text-xs text-red-400">
                  {activeOperative.role}
                </p>

                <p className="mt-2 text-xs text-zinc-400">
                  {activeOperative.directive}
                </p>
              </div>

              <button
                type="button"
                disabled={!activeUnlocked}
                onClick={() => router.push(activeRoute)}
                className="flex items-center justify-center gap-2 rounded-sm border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs font-bold text-red-400 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {activeUnlocked ? (
                  <Unlock size={15} />
                ) : (
                  <Lock size={15} />
                )}
                {activeOperative.actionLabel}
                <ChevronRight size={15} />
              </button>
            </div>
          </section>
        )}

        {/* ATREYA LEARNING DASHBOARD */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_clamp(18rem,27vw,22rem)] xl:gap-6">
          <div className="min-w-0 space-y-5 xl:space-y-6">
            <section className={PROFILE_PANEL}>
              <div className="mb-4 flex items-center gap-3">
                <Activity className="h-6 w-6 shrink-0 text-primaryText" />
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                    My Learning Dashboard
                  </h2>
                  <p className="mt-1 text-sm text-foreground/60">
                    Your ATREYA MED learning environment.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {LEARNING_MODULES.map((module) => {
                  const Icon = module.icon;

                  return (
                    <button
                      key={module.id}
                      type="button"
                      onClick={() =>
                        router.push(module.href)
                      }
                      className="group min-w-0 rounded-lg border border-surfaceBorder bg-background/50 p-4 text-left transition hover:border-primary/40 hover:bg-primary/5"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <Icon className="h-6 w-6 text-primaryText" />
                        <ArrowUpRight
                          size={17}
                          className="text-foreground/40 transition group-hover:text-primary"
                        />
                      </div>

                      <p className="text-[10px] font-bold tracking-widest text-primaryText">
                        {module.tag}
                      </p>

                      <h3 className="mt-1 font-bold text-foreground">
                        {module.title}
                      </h3>

                      <p className="mt-1 text-sm leading-relaxed text-foreground/70">
                        {module.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ORIGINAL ATREYA PROJECT ASSETS */}
            <section className={PROFILE_PANEL}>
              <div className="mb-4 flex items-center gap-3">
                <LibraryBig className="h-6 w-6 shrink-0 text-primaryText" />
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                    ATREYA Project Assets
                  </h2>
                  <p className="mt-1 text-sm text-foreground/60">
                    Educational resources and clinical learning tools.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {RESOURCE_MODULES.map((resource) => {
                  const Icon = resource.icon;

                  return (
                    <button
                      key={resource.title}
                      type="button"
                      onClick={() =>
                        router.push(resource.href)
                      }
                      className="group flex w-full items-center gap-3 rounded-lg border border-surfaceBorder bg-background/50 p-3 text-left transition hover:border-primary/40"
                    >
                      <div className="shrink-0 rounded-lg bg-primary/10 p-2.5 text-primaryText">
                        <Icon size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-foreground">
                          {resource.title}
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-foreground/60">
                          {resource.description}
                        </p>
                      </div>

                      <ChevronRight
                        size={18}
                        className="shrink-0 text-foreground/40 group-hover:text-primary"
                      />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* SIDEBAR */}
          <aside className="min-w-0 space-y-5 xl:space-y-6">
            {/* SCHOLAR PASS STATUS CARD */}
            <section className={`${PROFILE_PANEL} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`shrink-0 rounded-lg border p-2.5 ${
                      isPremium
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-500"
                        : "border-surfaceBorder bg-background text-foreground/60"
                    }`}
                  >
                    <Crown size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-foreground/55">
                      Membership
                    </p>
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      Scholar Pass Status
                    </h2>
                  </div>
                </div>

                {isPremium ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={12} />
                    Active
                  </span>
                ) : hasExpiredPass ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-500">
                    <AlertTriangle size={12} />
                    Expired
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-surfaceBorder bg-background px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-foreground/60">
                    Free Tier
                  </span>
                )}
              </div>

              {isPremium ? (
                <div className="space-y-4">
                  <div className="rounded-sm border border-surfaceBorder bg-background/60 p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-foreground/60">
                        Last Pass / Grant
                      </span>
                      <span className="min-w-0 text-right font-bold text-foreground [overflow-wrap:anywhere]">
                        {premiumPlanName || "ATREYA Scholar Pro"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-foreground/60">
                        <Calendar size={13} />
                        Valid Until
                      </span>
                      <span className="font-bold text-foreground">
                        {premiumExpiresAt
                          ? formatPassDate(premiumExpiresAt)
                          : "Unlimited / Granted"}
                      </span>
                    </div>

                    {daysRemaining !== null && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-foreground/60">
                          <Clock size={13} />
                          Remaining
                        </span>
                        <span
                          className={`font-bold ${
                            isExpiringSoon
                              ? "text-amber-500"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {daysRemaining}{" "}
                          {daysRemaining === 1 ? "day" : "days"}
                        </span>
                      </div>
                    )}

                    {lastPaymentId && (
                      <div className="flex items-center justify-between gap-2 border-t border-surfaceBorder pt-2.5">
                        <span className="inline-flex items-center gap-1.5 text-foreground/55">
                          <Receipt size={13} />
                          Payment ID
                        </span>
                        <span className="font-mono text-[11px] text-foreground/80 truncate max-w-[140px]">
                          {lastPaymentId}
                        </span>
                      </div>
                    )}
                  </div>

                  {isExpiringSoon && (
                    <div className="flex items-start gap-2 rounded-sm border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-400">
                      <AlertTriangle
                        size={15}
                        className="shrink-0 mt-0.5"
                      />
                      <span>
                        Your pass expires soon. Renew early to stack new
                        days onto your current validity.
                      </span>
                    </div>
                  )}

                  {!isVerifiedAdmin && (
                    <Link
                      href="/pricing"
                      className="flex w-full items-center justify-between rounded-sm border border-surfaceBorder bg-background px-4 py-3 text-xs font-bold text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                    >
                      <span>Extend or Upgrade Pass</span>
                      <ChevronRight size={16} />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-foreground/70">
                    {hasExpiredPass && premiumExpiresAt ? (
                      <>
                        Your previous{" "}
                        <strong>
                          {premiumPlanName || "Pro Pass"}
                        </strong>{" "}
                        expired on{" "}
                        <strong>
                          {formatPassDate(premiumExpiresAt)}
                        </strong>
                        . Renew anytime with a one-time pass—no
                        auto-debits.
                      </>
                    ) : (
                      "You are on the Free Scholar Tier. Unlock full NCISM handwritten notebooks, solved university PYQs, and clinical references."
                    )}
                  </p>

                  <div className="space-y-2.5">
                    <Link
                      href="/pricing"
                      className="flex w-full items-center justify-between rounded-xl border border-primary/50 bg-primary/10 px-4 py-3 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors"
                    >
                      <span>Compare All Passes (From ₹199)</span>
                      <ChevronRight size={16} />
                    </Link>

                    <PremiumPaymentButton
                      planId="semester"
                      label="Quick Unlock — Semester (₹499)"
                    />
                  </div>
                </div>
              )}
            </section>

            <section className="relative overflow-hidden rounded-xl border border-amber-800/30 bg-gradient-to-br from-amber-900 to-black p-4 shadow-sm sm:p-5 xl:p-6 dark:from-black dark:to-amber-950">
              <div className="relative z-10">
                <LibraryBig className="mb-3 h-6 w-6 text-amber-400" />

                <h2 className="font-heading text-xl font-bold text-white">
                  ATREYA Resource Vault
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Discover BAMS educational materials,
                  clinical resources, and Ayurveda
                  learning content.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    router.push("/bams-hub")
                  }
                  className="mt-4 flex w-full items-center justify-between gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2.5 text-sm font-bold text-white hover:bg-white/20"
                >
                  Explore Resources
                  <ChevronRight size={18} />
                </button>
              </div>
            </section>

            <section className={`${PROFILE_PANEL} text-center`}>
              <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-success" />

              <h3 className="font-heading text-xl font-bold text-foreground">
                Secure Scholar Account
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                Your ATREYA MED account is protected
                through Firebase Authentication.
                Administrator access is verified
                separately by the server.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
