"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSessionSummary } from "../context/SessionContext";
import { trackProductEvent } from "../lib/analytics/client";

export default function RenewalNotice() {
  const { session, isLoading } = useSessionSummary();
  const user = session.profile;
  const premiumExpiresAt = session.entitlement?.expiresAt ? new Date(session.entitlement.expiresAt) : null;
  const [now, setNow] = useState<number | null>(null);
  const viewTracked = useRef(false);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);
  const days = premiumExpiresAt && now !== null
    ? Math.ceil((premiumExpiresAt.getTime() - now) / 86_400_000)
    : null;
  useEffect(() => {
    if (days !== null && days <= 14 && !viewTracked.current) {
      viewTracked.current = true;
      trackProductEvent({ name: "renewal_view", route: "/pricing" });
    }
  }, [days]);
  if (isLoading || !user || days === null) return null;
  if (days > 14) return null;
  const urgency = days <= 0 ? "expired" : days <= 3 ? "urgent" : days <= 7 ? "soon" : "early";
  return (
    <aside role="status" data-renewal-stage={urgency} className="relative z-40 flex items-center justify-center gap-3 bg-warning/15 px-4 py-2 text-center text-sm font-semibold text-foreground">
      {days > 0 ? `Your Pro pass expires in ${days} day${days === 1 ? "" : "s"}.` : "Your Pro pass has expired."}
      <Link href="/pricing?intent=renewal" onClick={() => trackProductEvent({ name: "renewal_click", route: "/pricing" })} className="font-bold text-primaryText underline">View passes</Link>
    </aside>
  );
}
