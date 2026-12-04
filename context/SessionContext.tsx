"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Session = {
  authenticated: boolean;
  profile: { uid: string; email: string | null; displayName: string | null; photoURL: string | null } | null;
  role: "admin" | "user" | null;
  entitlement: { active: boolean; planName: string | null; expiresAt: string | null } | null;
};

const anonymous: Session = { authenticated: false, profile: null, role: null, entitlement: null };
const SessionContext = createContext({ session: anonymous, isLoading: true, refresh: async () => {} });

export function SessionSummaryProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session>(anonymous);
  const [isLoading, setIsLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      if (!response.ok) { setSession(anonymous); return; }
      const body = await response.json();
      setSession({ authenticated: body.authenticated === true, profile: body.profile || null, role: body.role || null, entitlement: body.entitlement || null });
    } catch { setSession(anonymous); }
    finally { setIsLoading(false); }
  }, []);
  useEffect(() => {
    const start = window.setTimeout(() => void refresh(), 0);
    const changed = () => void refresh();
    window.addEventListener("atreya:session-changed", changed);
    return () => { window.clearTimeout(start); window.removeEventListener("atreya:session-changed", changed); };
  }, [refresh]);
  return <SessionContext.Provider value={{ session, isLoading, refresh }}>{children}</SessionContext.Provider>;
}

export const useSessionSummary = () => useContext(SessionContext);
