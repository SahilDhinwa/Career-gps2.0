"use client";

import { useCallback, useEffect, useState } from "react";
import { useSessionSummary } from "../../context/SessionContext";

export type ProgressKind = "lesson" | "quiz" | "checklist";
export type ProgressRecord = { itemId: string; kind: ProgressKind; completed: boolean; score?: number };
const GUEST_PROGRESS_KEY = "atreya_guest_progress_v1";

function readGuestProgress(): Record<string, ProgressRecord> {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(GUEST_PROGRESS_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function makeProgressId(...parts: string[]): string {
  return parts.join(":").toLowerCase().replace(/[^a-z0-9:_-]+/g, "-").slice(0, 240);
}

export function useLearnerProgress() {
  const { session } = useSessionSummary();
  const user = session.profile;
  const [records, setRecords] = useState<Record<string, ProgressRecord>>({});

  useEffect(() => {
    if (!user) { setRecords(readGuestProgress()); return; }
    let active = true;
    fetch("/api/progress", { credentials: "same-origin", cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Progress unavailable");
      return response.json();
    }).then((body) => {
      if (!active) return;
      const next: Record<string, ProgressRecord> = {};
      for (const item of body.records || []) next[item.itemId] = item as ProgressRecord;
      setRecords(next);
    }).catch(() => { /* progress remains available for the current session */ });
    return () => { active = false; };
  }, [user]);

  const saveProgress = useCallback(async (
    itemId: string,
    kind: ProgressKind,
    completed: boolean,
    score?: number,
  ) => {
    const record = { itemId, kind, completed, ...(score === undefined ? {} : { score }) };
    setRecords((current) => ({ ...current, [itemId]: record }));
    if (!user) {
      setRecords((current) => {
        const next = { ...current, [itemId]: record };
        try { window.localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(next)); } catch { /* storage may be unavailable */ }
        return next;
      });
      return;
    }
    const response = await fetch("/api/progress", {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record),
    });
    if (!response.ok) throw new Error("Unable to save progress.");
  }, [user]);

  return { records, saveProgress, isSignedIn: Boolean(user) };
}
