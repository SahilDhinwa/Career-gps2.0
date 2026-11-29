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
  type User,
} from "firebase/auth";

import {
  doc,
  getDoc,
  Timestamp,
  type DocumentData,
} from "firebase/firestore";

export interface AtreyaUserData extends DocumentData {
  uid?: string;
  email?: string;
  displayName?: string;
  photoURL?: string;

  role?: string;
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
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  isPremium: false,
  premiumPlanName: null,
  premiumExpiresAt: null,
  isLoading: true,
  refreshUserData: async () => {},
});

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

function evaluatePremiumStatus(data: AtreyaUserData): {
  active: boolean;
  expiresAt: Date | null;
  planName: string | null;
} {
  const expiresAt = parseExpiryDate(data.premiumExpiresAt);
  const planName =
    typeof data.premiumPlanName === "string" &&
    data.premiumPlanName.trim()
      ? data.premiumPlanName.trim()
      : null;

  if (data.role === "admin") {
    return {
      active: true,
      expiresAt,
      planName: planName || "Administrator Access",
    };
  }

  if (data.isPremium !== true) {
    return { active: false, expiresAt, planName };
  }

  // Manual grants from BATCOMPUTER without an expiry remain active.
  if (!expiresAt) {
    return {
      active: true,
      expiresAt: null,
      planName: planName || "ATREYA Scholar Pro",
    };
  }

  const active = expiresAt.getTime() > Date.now();
  return { active, expiresAt, planName };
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

          clearCachedUserData(
            currentUser.uid
          );

          return;
        }

        const data =
          snapshot.data() as AtreyaUserData;

        const status = evaluatePremiumStatus(data);

        setUserData(data);
        setIsPremium(status.active);
        setPremiumPlanName(status.planName);
        setPremiumExpiresAt(status.expiresAt);

        saveCachedUserData(
          currentUser.uid,
          data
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
          setIsLoading(false);

          return;
        }

        setUser(currentUser);
        setUserData(null);
        setIsPremium(false);
        setPremiumPlanName(null);
        setPremiumExpiresAt(null);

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

        setIsLoading(false);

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
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
