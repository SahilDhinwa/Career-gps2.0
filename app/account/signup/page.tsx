
"use client";

import {
  Suspense,
  useCallback,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import type {
  User as FirebaseUser,
} from "firebase/auth";

import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";

import {
  BookOpen,
  Compass,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

import Link from "next/link";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useTheme,
} from "next-themes";

import {
  auth,
  googleProvider,
} from "../../../lib/firebase";

import {
  ensureScholarProfile,
  getSafeRedirect,
} from "../../../lib/auth/account";

import {
  createServerSession,
} from "../../../lib/auth/createServerSession";

import CinematicIntro from "../../../components/CinematicIntro";
import { trackAyurvedaBasics, trackProductEvent } from "../../../lib/analytics/client";
import { AYURVEDA_BASICS_PATH, LESSON_CAMPAIGN_PARAM, parseLessonCampaign } from "../../../lib/analytics/ayurveda-basics";
import {
  ACCOUNT_AUDIENCES,
  isAccountAudience,
  isClinicalAccountAudience,
  type AccountAudience,
} from "../../../lib/auth/audience";
import {
  MEDICAL_SYSTEMS,
  parseClinicalCredential,
  type ClinicalCredentialInput,
} from "../../../lib/clinical/credentials";

const AUDIENCE_ICONS = {
  doctor: Stethoscope,
  intern: GraduationCap,
  exam: BookOpen,
  explorer: Compass,
} as const;

type CredentialDraft = Record<
  "medicalSystem" | "qualification" | "registrationNumber" |
  "registeringCouncil" | "practiceState" | "institution" |
  "supervisorName" | "supervisorRegistrationNumber" | "expectedCompletion",
  string
>;

const EMPTY_CREDENTIAL: CredentialDraft = {
  medicalSystem: "ayurveda",
  qualification: "",
  registrationNumber: "",
  registeringCouncil: "",
  practiceState: "",
  institution: "",
  supervisorName: "",
  supervisorRegistrationNumber: "",
  expectedCompletion: "",
};

function getAuthErrorCode(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return "";
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();

  const {
    setTheme,
  } = useTheme();

  const redirectUrl = getSafeRedirect(
    params.get("redirect")
  );
  const lessonCampaign = parseLessonCampaign(params.get(LESSON_CAMPAIGN_PARAM));

  const isBatmanMode =
    params.get("mode") === "batman";

  const requestedAudience = params.get("audience");

  const [audience, setAudience] =
    useState<AccountAudience | null>(
      isAccountAudience(requestedAudience)
        ? requestedAudience
        : null
    );

  const [signupStep, setSignupStep] = useState<"audience" | "details">(
    "audience"
  );

  const [credentialDraft, setCredentialDraft] =
    useState<CredentialDraft>(EMPTY_CREDENTIAL);

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(false);

  const [showIntro, setShowIntro] =
    useState(false);

  const finishingRef = useRef(false);

  const getCredential = useCallback((): ClinicalCredentialInput | undefined => {
    if (!isClinicalAccountAudience(audience)) return undefined;
    return parseClinicalCredential(
      { ...credentialDraft, applicantType: audience },
      audience
    ) ?? undefined;
  }, [audience, credentialDraft]);

  const finishAuthentication = useCallback(() => {
    try {
      localStorage.setItem("atreya_intro_seen", "1");
    } catch {
      // Private browsing may disable local storage.
    }
    setShowIntro(false);
    setIsLoading(false);
    router.replace(redirectUrl);
  }, [redirectUrl, router]);

  const completeSignup = useCallback(
    async (
      user: FirebaseUser,
      preferredName: string | undefined,
      isNewAccount: boolean
    ) => {
      if (finishingRef.current) {
        return;
      }

      finishingRef.current = true;

      setIsLoading(true);
      setError("");

      try {
        // Establish server authentication first.
        await createServerSession(user);
        trackProductEvent({ name: "auth_complete", route: redirectUrl });
      } catch (sessionError) {
        console.error(
          "Server session creation failed:",
          sessionError
        );

        await signOut(auth);

        finishingRef.current = false;
        setShowIntro(false);
        setIsLoading(false);

        setError("Account created; sign in to continue.");

        return;
      }

      // Preserve existing Firestore scholar profile.
      try {
        await ensureScholarProfile(
          user,
          preferredName,
          audience ?? undefined,
          getCredential()
        );
        if (isNewAccount && audience === "explorer" && redirectUrl === AYURVEDA_BASICS_PATH) {
          trackAyurvedaBasics("signups", lessonCampaign);
        }
      } catch (profileError) {
        console.warn(
          "Scholar profile synchronization pending.",
          profileError
        );
      }

      // Preserve Batman mode.
      if (isBatmanMode) {
        setTheme("batman");
      }

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let introSeen = false;
      try {
        introSeen = localStorage.getItem("atreya_intro_seen") === "1";
      } catch {
        introSeen = true;
      }
      if (reduceMotion || introSeen) {
        finishAuthentication();
      } else {
        setShowIntro(true);
      }
    },
    [
      isBatmanMode,
      redirectUrl,
      lessonCampaign,
      setTheme,
      finishAuthentication,
      audience,
      getCredential,
    ]
  );

  const handleEmailSignup = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!audience) {
      setError("Choose the learning path that best matches you.");
      setIsLoading(false);
      return;
    }

    if (isClinicalAccountAudience(audience) && !getCredential()) {
      setError("Complete every required professional credential field before creating a clinical account.");
      setIsLoading(false);
      return;
    }

    if (!trimmedName) {
      setError("Please enter your full name.");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      setIsLoading(false);
      return;
    }

    try {
      const result =
        await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );

      try {
        await updateProfile(result.user, {
          displayName: trimmedName,
        });
      } catch (profileError) {
        console.warn(
          "Firebase display name update pending.",
          profileError
        );
      }

      await completeSignup(
        result.user,
        trimmedName,
        true
      );
    } catch (signupError) {
      console.error(
        "Email signup:",
        signupError
      );

      const code =
        getAuthErrorCode(signupError);

      setShowIntro(false);
      setIsLoading(false);

      setError(
        code === "auth/email-already-in-use"
          ? "This email is already registered. Please log in."
          : code === "auth/weak-password"
            ? "Choose a stronger password."
            : "Account creation failed. Please try again."
      );
    }
  };

  const handleGoogleSignup = async () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError("");

    if (!audience) {
      setError("Choose the learning path that best matches you.");
      setIsLoading(false);
      return;
    }

    if (isClinicalAccountAudience(audience) && !getCredential()) {
      setError("Complete every required professional credential field before continuing with Google.");
      setIsLoading(false);
      return;
    }

    try {
      const result =
        await signInWithPopup(
          auth,
          googleProvider
        );

      await completeSignup(result.user, undefined, getAdditionalUserInfo(result)?.isNewUser === true);
    } catch (googleError) {
      const code =
        getAuthErrorCode(googleError);

      if (
        code === "auth/popup-blocked" ||
        code ===
          "auth/operation-not-supported-in-this-environment" ||
        code === "auth/internal-error"
      ) {
        console.error(
          "Google signup popup authentication:",
          googleError
        );

        setError(
          code === "auth/popup-blocked"
            ? "Google sign-up was blocked. Allow popups for this site and try again."
            : "Google sign-up is unavailable in this browser. Open the site in Chrome or use email and password."
        );

        setIsLoading(false);

        return;
      }

      console.error(
        "Google signup:",
        googleError
      );

      setError(
        code === "auth/unauthorized-domain"
          ? "This domain must be authorized in Firebase Authentication."
          : code === "auth/popup-closed-by-user" ||
              code === "auth/cancelled-popup-request"
            ? "Google sign-in was cancelled."
            : "Google authentication failed. Please try again."
      );

      setIsLoading(false);
    }
  };

  const loginHref =
    `/account/login?redirect=${encodeURIComponent(
      redirectUrl
    )}${isBatmanMode ? "&mode=batman" : ""}${audience ? `&audience=${audience}` : ""}`;

  const selectedAudience = ACCOUNT_AUDIENCES.find(
    (option) => option.id === audience
  );

  const continueToDetails = () => {
    if (!audience) {
      setError("Choose how you want to join ATREYA MED.");
      return;
    }

    setError("");
    setSignupStep("details");
  };

  return (
    <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-surfaceBorder bg-surface p-6 shadow-xl transition-colors duration-300 sm:p-8">
      {/* BRAND HEADER */}

      <div className="mb-8 select-none text-center">
        <span className="mb-4 inline-block rounded-full border border-primary/30 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
          {signupStep === "audience"
            ? "ATREYA MED • Choose account type"
            : `ATREYA MED • ${selectedAudience?.shortTitle ?? "Account"} signup`}
        </span>

        <h1 className="mb-2 font-heading text-3xl font-extrabold text-foreground">
          {signupStep === "audience" ? "How would you like to join?" : "Complete your signup"}
        </h1>

        <p className="text-sm font-medium text-foreground/60">
          {signupStep === "audience"
            ? "Choose one option first. Your relevant signup form will open next."
            : `Enter the information required for a ${selectedAudience?.title.toLowerCase() ?? "member"} account.`}
        </p>
      </div>

      {signupStep === "audience" && <fieldset className="mb-6">
        <legend className="mb-3 text-sm font-bold text-foreground">
          I am joining as
        </legend>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACCOUNT_AUDIENCES.map((option) => {
            const Icon = AUDIENCE_ICONS[option.id];
            const selected = audience === option.id;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  if (audience !== option.id) {
                    setAudience(option.id);
                    setCredentialDraft(EMPTY_CREDENTIAL);
                  }
                  setError("");
                }}
                className={`rounded-xl border p-4 text-left transition-all ${
                  selected
                    ? "border-primary bg-primary/10 ring-2 ring-primary/15"
                    : "border-surfaceBorder bg-background hover:border-primary/50"
                }`}
              >
                <Icon aria-hidden="true" className="mb-3 h-5 w-5 text-primary" />
                <span className="block text-sm font-extrabold text-foreground">
                  {option.title}
                </span>
                <span className="mt-1.5 block text-xs leading-relaxed text-foreground/65">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-foreground/60">
          Doctor and intern accounts remain locked until an administrator verifies the submitted registration against the appropriate professional register. Intern access is supervised research access only.
        </p>
      </fieldset>}

      {signupStep === "audience" && (
        <div className="mx-auto max-w-md">
          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-900/50 bg-red-950/20 p-3 text-center text-sm font-medium text-red-500">
              {error}
            </div>
          )}
          <button
            type="button"
            onClick={continueToDetails}
            className="w-full rounded-lg bg-primary px-4 py-3 font-bold text-white transition-colors hover:bg-primaryHover"
          >
            Continue to signup
          </button>
          <p className="mt-6 text-center text-sm font-medium text-foreground/60">
            Already an ATREYA scholar?{" "}
            <Link href={loginHref} className="font-bold text-primary hover:underline">Log in</Link>
          </p>
        </div>
      )}

      {signupStep === "details" && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surfaceBorder bg-background p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-foreground/50">Selected account type</p>
            <p className="mt-1 font-extrabold text-foreground">{selectedAudience?.title}</p>
          </div>
          <button
            type="button"
            onClick={() => { setSignupStep("audience"); setError(""); }}
            className="rounded-lg border border-surfaceBorder bg-surface px-4 py-2 text-sm font-bold text-foreground hover:border-primary/50"
          >
            Change account type
          </button>
        </div>
      )}

      {signupStep === "details" && isClinicalAccountAudience(audience) && (
        <fieldset className="mb-6 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5">
          <legend className="px-2 text-sm font-extrabold text-foreground">
            {audience === "doctor" ? "Professional verification" : "Intern verification"}
          </legend>
          <p className="mb-4 text-xs leading-relaxed text-foreground/65">
            Enter details exactly as shown in the NMC/State Medical Council or NCISM/State Board register. Submission creates a pending application; it does not grant immediate clinical access.
            Access also requires a current ethics-approved protocol and named research site. Read the{" "}
            <Link href="/clinical-research/legal" className="font-bold text-primary underline">legal and research status</Link>.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-bold text-foreground">
              Medical system
              <select
                value={credentialDraft.medicalSystem}
                onChange={(event) => setCredentialDraft((value) => ({ ...value, medicalSystem: event.target.value }))}
                className="w-full rounded-lg border border-surfaceBorder bg-background px-3 py-3 text-sm text-foreground"
              >
                {MEDICAL_SYSTEMS.map((system) => (
                  <option key={system.value} value={system.value}>{system.label}</option>
                ))}
              </select>
            </label>
            {([
              ["qualification", "Qualification", audience === "doctor" ? "e.g. BAMS, MBBS, MD" : "e.g. BAMS intern, MBBS intern"],
              ["registrationNumber", audience === "doctor" ? "Registration number" : "Provisional registration number", "As printed by the council"],
              ["registeringCouncil", "Registering council or board", "Full official name"],
              ["practiceState", "State / jurisdiction", "e.g. Rajasthan"],
              ["institution", audience === "doctor" ? "Current clinic / institution" : "College / internship hospital", "Official institution name"],
            ] as const).map(([field, label, placeholder]) => (
              <label key={field} className="space-y-1.5 text-xs font-bold text-foreground">
                {label}
                <input
                  required
                  value={credentialDraft[field]}
                  onChange={(event) => setCredentialDraft((value) => ({ ...value, [field]: event.target.value }))}
                  placeholder={placeholder}
                  className="w-full rounded-lg border border-surfaceBorder bg-background px-3 py-3 text-sm text-foreground placeholder:text-foreground/40"
                />
              </label>
            ))}
            {audience === "intern" && (
              <>
                <label className="space-y-1.5 text-xs font-bold text-foreground">
                  Supervising doctor
                  <input required value={credentialDraft.supervisorName} onChange={(event) => setCredentialDraft((value) => ({ ...value, supervisorName: event.target.value }))} className="w-full rounded-lg border border-surfaceBorder bg-background px-3 py-3 text-sm text-foreground" />
                </label>
                <label className="space-y-1.5 text-xs font-bold text-foreground">
                  Supervisor registration number
                  <input required value={credentialDraft.supervisorRegistrationNumber} onChange={(event) => setCredentialDraft((value) => ({ ...value, supervisorRegistrationNumber: event.target.value }))} className="w-full rounded-lg border border-surfaceBorder bg-background px-3 py-3 text-sm text-foreground" />
                </label>
                <label className="space-y-1.5 text-xs font-bold text-foreground sm:col-span-2">
                  Expected internship completion
                  <input type="date" required value={credentialDraft.expectedCompletion} onChange={(event) => setCredentialDraft((value) => ({ ...value, expectedCompletion: event.target.value }))} className="w-full rounded-lg border border-surfaceBorder bg-background px-3 py-3 text-sm text-foreground" />
                </label>
              </>
            )}
          </div>
        </fieldset>
      )}

      {signupStep === "details" && <>
      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="mx-auto mb-6 max-w-md rounded-lg border border-red-900/50 bg-red-950/20 p-3 text-center text-sm font-medium text-red-500"
        >
          {error}
        </div>
      )}

      {/* EMAIL SIGNUP */}

      <form
        onSubmit={handleEmailSignup}
        className="mx-auto mb-6 max-w-md space-y-4"
      >
        {/* FULL NAME */}

        <div className="relative">
          <UserRound
            aria-hidden="true"
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40"
          />

          <input
            type="text"
            required
            autoComplete="name"
            aria-label="Full name"
            placeholder="Full Name"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            className="w-full rounded-lg border border-surfaceBorder bg-background py-3 pl-11 pr-4 text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* EMAIL */}

        <div className="relative">
          <Mail
            aria-hidden="true"
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40"
          />

          <input
            type="email"
            required
            autoComplete="email"
            aria-label="Email address"
            placeholder="Email Address"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            className="w-full rounded-lg border border-surfaceBorder bg-background py-3 pl-11 pr-4 text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* PASSWORD */}

        <div className="relative">
          <Lock
            aria-hidden="true"
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40"
          />

          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            aria-label="Password"
            placeholder="Password (minimum 6 characters)"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            className="w-full rounded-lg border border-surfaceBorder bg-background py-3 pl-11 pr-4 text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* SUBMIT */}

        <p className="text-xs leading-relaxed text-foreground/65">
          By creating an account, you confirm that you are at least 18 years old.
          A learner under 18 must use an account created and supervised by a parent
          or legal guardian. You agree
          to the <Link href="/terms" className="font-semibold text-primaryText underline">Terms</Link>{" "}
          and <Link href="/privacy-policy" className="font-semibold text-primaryText underline">Privacy Policy</Link>.
        </p>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-bold text-white transition-all hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              Create {audience
                ? ACCOUNT_AUDIENCES.find((option) => option.id === audience)?.shortTitle
                : "ATREYA"} Account
            </>
          )}
        </button>
      </form>

      {/* DIVIDER */}

      <div className="mx-auto mb-6 flex max-w-md items-center gap-4">
        <div className="h-px flex-1 bg-surfaceBorder" />

        <span className="text-xs font-bold uppercase tracking-widest text-foreground/40">
          Or
        </span>

        <div className="h-px flex-1 bg-surfaceBorder" />
      </div>

      {/* GOOGLE SIGNUP */}

     <button
        type="button"
        onClick={handleGoogleSignup}
        disabled={isLoading}
        className="mx-auto mb-6 flex w-full max-w-md cursor-pointer items-center justify-center gap-2 rounded-lg border border-surfaceBorder bg-surface px-4 py-3 font-bold text-foreground transition-all hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        Continue with Google
      </button>

      {/* LOGIN LINK */}

      <p className="text-center text-sm font-medium text-foreground/60">
        Already an ATREYA scholar?{" "}
        <Link
          href={loginHref}
          className="font-bold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>

      {/* SECURITY FOOTER */}

      <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-2 border-t border-surfaceBorder pt-6 text-xs font-medium text-foreground/50">
        <ShieldCheck className="h-4 w-4" />
        Authentication powered by Firebase
      </div>
      </>}

      {/* CINEMATIC INTRO */}

      <CinematicIntro
        isActive={showIntro}
        mode={
          isBatmanMode
            ? "batman"
            : "standard"
        }
        onComplete={finishAuthentication}
      />
    </div>
  );
}

export default function SignupPage() {
  return (
    <div data-page-main="" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-6 transition-colors duration-300">
      <div className="pointer-events-none absolute right-0 top-0 h-[800px] w-[800px] -translate-y-1/2 translate-x-1/3 rounded-full bg-primary/5 blur-3xl" />

      <div className="pointer-events-none absolute bottom-0 left-0 h-[600px] w-[600px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/5 blur-3xl" />

      <Suspense
        fallback={
          <div className="relative z-10 flex w-full max-w-3xl justify-center rounded-2xl border border-surfaceBorder bg-surface p-8 py-20 shadow-xl">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        }
      >
        <SignupForm />
      </Suspense>
    </div>
  );
}
