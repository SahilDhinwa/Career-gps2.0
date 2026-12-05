
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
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
  getRedirectResult,
  signOut,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  sendPasswordResetEmail,
} from "firebase/auth";

import {
  ArrowRight,
  Chrome,
  Lock,
  Mail,
  ShieldCheck,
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
import { trackProductEvent } from "../../../lib/analytics/client";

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

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();

  const {
    theme,
    setTheme,
  } = useTheme();

  const redirectUrl = getSafeRedirect(
    params.get("redirect")
  );

  const isBatmanMode =
    params.get("mode") === "batman" ||
    theme === "batman";

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");
  const [status, setStatus] = useState("");

  const [isLoading, setIsLoading] =
    useState(false);

  const [showIntro, setShowIntro] =
    useState(false);

  const finishingRef = useRef(false);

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

  const completeLogin = useCallback(
    async (user: FirebaseUser) => {
      if (finishingRef.current) {
        return;
      }

      finishingRef.current = true;

      setIsLoading(true);
      setError("");

      try {
        // The secure server session must exist
        // before navigating to protected pages.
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

        setError(
          "Secure session could not be established. Please sign in again."
        );

        return;
      }

      // Firestore profile synchronization is
      // independent of server authentication.
      try {
        await ensureScholarProfile(user);
      } catch (profileError) {
        console.warn(
          "Scholar profile synchronization pending.",
          profileError
        );
      }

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
      setTheme,
      finishAuthentication,
    ]
  );

  // Handle return from Google redirect login.
  useEffect(() => {
    let active = true;

    getRedirectResult(auth)
      .then(async (result) => {
        if (
          active &&
          result?.user
        ) {
          await completeLogin(result.user);
        }
      })
      .catch((redirectError) => {
        if (!active) {
          return;
        }

        console.error(
          "Google redirect authentication:",
          redirectError
        );

        const code =
          getAuthErrorCode(redirectError);

        setError(
          code === "auth/unauthorized-domain"
            ? "This domain must be authorized in Firebase Authentication."
            : "Google authentication could not be completed."
        );

        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [completeLogin]);

  const handleEmailLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result =
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      // No separate redirect here.
      // completeLogin creates the server session.
      await completeLogin(result.user);
    } catch (loginError) {
      console.error(
        "Email login:",
        loginError
      );

      setShowIntro(false);
      setIsLoading(false);

      setError(
        "Invalid email or password. Please try again."
      );
    }
  };

  const handleGoogleLogin = async () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result =
        await signInWithPopup(
          auth,
          googleProvider
        );

      await completeLogin(result.user);
    } catch (googleError) {
      const code =
        getAuthErrorCode(googleError);

      if (
        code === "auth/popup-blocked" ||
        code ===
          "auth/operation-not-supported-in-this-environment" ||
        code === "auth/internal-error"
      ) {
        try {
          await signInWithRedirect(
            auth,
            googleProvider
          );

          return;
        } catch (redirectError) {
          console.error(
            "Google redirect fallback:",
            redirectError
          );

          setError(
            "Google redirect could not be started."
          );

          setIsLoading(false);

          return;
        }
      }

      console.error(
        "Google login:",
        googleError
      );

      setError(
        code === "auth/unauthorized-domain"
          ? "This domain must be added to Firebase Authentication authorized domains."
          : code === "auth/popup-closed-by-user" ||
              code === "auth/cancelled-popup-request"
            ? "Google sign-in was cancelled."
            : "Google authentication failed. Please try again."
      );

      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    const address = email.trim();
    setError("");
    setStatus("");
    if (!address) {
      setError("Enter your email address first.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, address);
      setStatus("If an account exists for this email, a password-reset link has been sent.");
    } catch {
      setStatus("If an account exists for this email, a password-reset link has been sent.");
    }
  };

  const signupHref =
    `/account/signup?redirect=${encodeURIComponent(
      redirectUrl
    )}${isBatmanMode ? "&mode=batman" : ""}`;

  return (
    <div className="relative z-10 w-full max-w-md rounded-2xl border border-surfaceBorder bg-surface p-6 shadow-xl transition-colors duration-300 sm:p-8">
      {/* BRAND HEADER */}

      <div className="mb-8 select-none text-center">
        <span className="mb-4 inline-block rounded-full border border-primary/30 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
          ATREYA MED • Scholar Access
        </span>

        <h1 className="mb-2 font-heading text-3xl font-extrabold text-foreground">
          Welcome Back
        </h1>

        <p className="text-sm font-medium text-foreground/60">
          Continue your Ayurveda learning journey.
        </p>
      </div>

      {/* ERROR */}

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-900/50 bg-red-950/20 p-3 text-center text-sm font-medium text-red-500"
        >
          {error}
        </div>
      )}
      {status && (
        <div role="status" className="mb-6 rounded-lg border border-emerald-700/40 bg-emerald-950/10 p-3 text-center text-sm font-medium text-successText">
          {status}
        </div>
      )}

      {/* EMAIL LOGIN */}

      <form
        onSubmit={handleEmailLogin}
        className="mb-6 space-y-4"
      >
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

        <button
          type="button"
          onClick={handlePasswordReset}
          disabled={isLoading}
          className="ml-auto block text-sm font-semibold text-primaryText underline-offset-4 hover:underline disabled:opacity-50"
        >
          Forgot password?
        </button>

        <div className="relative">
          <Lock
            aria-hidden="true"
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40"
          />

          <input
            type="password"
            required
            autoComplete="current-password"
            aria-label="Password"
            placeholder="Password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            className="w-full rounded-lg border border-surfaceBorder bg-background py-3 pl-11 pr-4 text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-bold text-white transition-all hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              Log In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* DIVIDER */}

      <div className="mb-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-surfaceBorder" />

        <span className="text-xs font-bold uppercase tracking-widest text-foreground/40">
          Or
        </span>

        <div className="h-px flex-1 bg-surfaceBorder" />
      </div>

      {/* GOOGLE LOGIN */}

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isLoading}
        className="mb-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-surfaceBorder bg-surface px-4 py-3 font-bold text-foreground transition-all hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Chrome className="h-5 w-5 text-blue-500" />
        Continue with Google
      </button>

      {/* SIGNUP LINK */}

      <p className="text-center text-sm font-medium text-foreground/60">
        New to ATREYA MED?{" "}
        <Link
          href={signupHref}
          className="font-bold text-primary hover:underline"
        >
          Create Account
        </Link>
      </p>

      {/* SECURITY FOOTER */}

      <div className="mt-8 flex items-center justify-center gap-2 border-t border-surfaceBorder pt-6 text-xs font-medium text-foreground/50">
        <ShieldCheck className="h-4 w-4" />
        Authentication powered by Firebase
      </div>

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

export default function LoginPage() {
  return (
    <div data-page-main="" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-6 transition-colors duration-300">
      <div className="pointer-events-none absolute right-0 top-0 h-[800px] w-[800px] -translate-y-1/2 translate-x-1/3 rounded-full bg-primary/5 blur-3xl" />

      <div className="pointer-events-none absolute bottom-0 left-0 h-[600px] w-[600px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/5 blur-3xl" />

      <Suspense
        fallback={
          <div className="relative z-10 flex w-full max-w-md justify-center rounded-2xl border border-surfaceBorder bg-surface p-8 py-20 shadow-xl">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
