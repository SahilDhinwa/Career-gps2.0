"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { auth, db } from "../lib/firebase";

import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";

import {
  doc,
  getDoc,
  Timestamp,
  type DocumentData,
} from "firebase/firestore";
import type { AccountAudience } from "../lib/auth/audience";

export interface AtreyaUserData extends DocumentData {
  uid?: string;
  email?: string;
  displayName?: string;
  photoURL?: string;

  role?: string;
  audience?: AccountAudience;
  credentialVerification?: {
    status: "pending" | "verified" | "rejected" | "suspended";
    applicantType?: "doctor" | "intern" | null;
  } | null;
  researchAuthorization?: {
    status: "approved" | "not_approved" | "suspended";
    protocolReference?: string;
    researchSite?: string;
    validUntil?: string;
  } | null;
  isPremium?: boolean;
  premiumPlanId?: string;
  premiumPlanName?: string;
  premiumExpiresAt?: Timestamp | string | null;
  lastOrderId?: string;
  lastPaymentId?: string;

  roadmapProgress?: Record<
    string,
    number | string
  >;

  checklistProgress?: Record<
    string,
    string[]
  >;
}

interface AuthContextType {
  user: User | null;
  userData: AtreyaUserData | null;
  isPremium: boolean;
  premiumPlanName: string | null;
  premiumExpiresAt: Date | null;
  isLoading: boolean;
  serverSessionReady: boolean;
  refreshUserData: () => Promise<void>;
  retryServerSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  isPremium: false,
  premiumPlanName: null,
  premiumExpiresAt: null,
  isLoading: true,
  serverSessionReady: false,
  refreshUserData: async () => {},
  retryServerSession: async () => {},
});

interface SessionSummary {
  authenticated: true;
  role: "admin" | "user";
  entitlement: {
    active: boolean;
    status: string;
    planId: string | null;
    planName: string | null;
    expiresAt: string | null;
    lastOrderId: string | null;
    lastPaymentId: string | null;
  };
}

export const useAuth = () => useContext(AuthContext);

const CACHE_PREFIX = "veblen_cache_";

function getCacheKey(uid: string): string {
  return `${CACHE_PREFIX}${uid}`;
}

function parseExpiryDate(value: unknown): Date | null {
  if (!value) return null;

  if (value instanceof Timestamp) {
    const date = value.toDate();
    return Number.isFinite(date.getTime()) ? date : null;
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "seconds" in value &&
    typeof (value as { seconds: unknown }).seconds === "number"
  ) {
    const date = new Date(
      (value as { seconds: number }).seconds * 1000
    );
    return Number.isFinite(date.getTime()) ? date : null;
  }

  if (typeof value === "string" && value.trim()) {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date : null;
  }

  return null;
}

function readCachedUserData(
  uid: string
): AtreyaUserData | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = localStorage.getItem(
      getCacheKey(uid)
    );

    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return null;
    }

    return parsed as AtreyaUserData;
  } catch {
    return null;
  }
}

function saveCachedUserData(
  uid: string,
  data: AtreyaUserData
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(
      getCacheKey(uid),
      JSON.stringify(data)
    );
  } catch {
    // Storage may be unavailable or full.
  }
}

function clearCachedUserData(
  uid: string
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.removeItem(
      getCacheKey(uid)
    );
  } catch {
    // Ignore unavailable browser storage.
  }
}

export const AuthProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] =
    useState<User | null>(null);

  const [userData, setUserData] =
    useState<AtreyaUserData | null>(null);

  const [isPremium, setIsPremium] =
    useState(false);

  const [premiumPlanName, setPremiumPlanName] =
    useState<string | null>(null);

  const [premiumExpiresAt, setPremiumExpiresAt] =
    useState<Date | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [serverSessionReady, setServerSessionReady] =
    useState(false);

  const requestVersionRef = useRef(0);
  const mountedRef = useRef(false);

  const fetchUserData = useCallback(
    async (
      currentUser: User,
      requestVersion: number
    ): Promise<void> => {
      try {
        const userRef = doc(
          db,
          "users",
          currentUser.uid
        );

        const snapshot = await getDoc(userRef);

        let sessionResponse = await fetch("/api/auth/me", {
          credentials: "same-origin",
          cache: "no-store",
        });

        if (sessionResponse.status === 401) {
          const idToken = await currentUser.getIdToken(true);
          const createResponse = await fetch("/api/auth/session", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
          });

          if (!createResponse.ok) {
            await signOut(auth);
            return;
          }

          sessionResponse = await fetch("/api/auth/me", {
            credentials: "same-origin",
            cache: "no-store",
          });
        }

        if (!sessionResponse.ok) {
          throw new Error(`Server session check failed (${sessionResponse.status}).`);
        }

        const summary = (await sessionResponse.json()) as SessionSummary;

        if (
          !mountedRef.current ||
          requestVersionRef.current !==
            requestVersion ||
          auth.currentUser?.uid !==
            currentUser.uid
        ) {
          return;
        }

        if (!snapshot.exists()) {
          setUserData(null);
          setIsPremium(false);
          setPremiumPlanName(null);
          setPremiumExpiresAt(null);
          setServerSessionReady(true);

          clearCachedUserData(
            currentUser.uid
          );

          return;
        }

        const profileData = snapshot.data() as AtreyaUserData;
        const expiresAt = parseExpiryDate(summary.entitlement.expiresAt);
        const data: AtreyaUserData = {
          ...profileData,
          role: summary.role,
          isPremium: summary.entitlement.active,
          premiumPlanId: summary.entitlement.planId ?? undefined,
          premiumPlanName: summary.entitlement.planName ?? undefined,
          premiumExpiresAt: summary.entitlement.expiresAt,
          lastOrderId: summary.entitlement.lastOrderId ?? undefined,
          lastPaymentId: summary.entitlement.lastPaymentId ?? undefined,
        };

        setUserData(data);
        setIsPremium(summary.entitlement.active);
        setPremiumPlanName(summary.entitlement.planName);
        setPremiumExpiresAt(expiresAt);
        setServerSessionReady(true);

        saveCachedUserData(
          currentUser.uid,
          profileData
        );
      } catch (error) {
        console.error(
          "Error fetching user data:",
          error
        );

        if (
          mountedRef.current &&
          requestVersionRef.current ===
            requestVersion &&
          auth.currentUser?.uid ===
            currentUser.uid
        ) {
          setIsPremium(false);
          setPremiumPlanName(null);
          setPremiumExpiresAt(null);
          setServerSessionReady(false);

          setUserData((previous) => {
            if (!previous) {
              return null;
            }

            return {
              ...previous,
              isPremium: false,
              role: undefined,
            };
          });
        }
      } finally {
        if (
          mountedRef.current &&
          requestVersionRef.current === requestVersion
        ) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  const refreshUserData =
    useCallback(async (): Promise<void> => {
      const currentUser =
        auth.currentUser;

      if (!currentUser) {
        return;
      }

      const requestVersion =
        ++requestVersionRef.current;

      await fetchUserData(
        currentUser,
        requestVersion
      );
    }, [fetchUserData]);

  const retryServerSession = refreshUserData;

  useEffect(() => {
    mountedRef.current = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        const requestVersion =
          ++requestVersionRef.current;

        if (!currentUser) {
          setUser(null);
          setUserData(null);
          setIsPremium(false);
          setPremiumPlanName(null);
          setPremiumExpiresAt(null);
          setServerSessionReady(false);
          setIsLoading(false);

          return;
        }

        setUser(currentUser);
        setUserData(null);
        setIsPremium(false);
        setPremiumPlanName(null);
        setPremiumExpiresAt(null);
        setServerSessionReady(false);
        setIsLoading(true);

        const cachedData =
          readCachedUserData(
            currentUser.uid
          );

        if (cachedData) {
          setUserData({
            ...cachedData,
            role: undefined,
            isPremium: false,
          });
        }

        void fetchUserData(
          currentUser,
          requestVersion
        );
      }
    );

    return () => {
      mountedRef.current = false;
      requestVersionRef.current += 1;

      unsubscribe();
    };
  }, [fetchUserData]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        isPremium,
        premiumPlanName,
        premiumExpiresAt,
        isLoading,
        serverSessionReady,
        refreshUserData,
        retryServerSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
