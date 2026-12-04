"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackProductEvent } from "../lib/analytics/client";

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true") return;
    trackProductEvent({ name: "page_view", route: pathname });
    
    // Wait 1.5 seconds so it NEVER blocks the user's screen from loading
    const timer = setTimeout(async () => {
      try {
        let sessionId = sessionStorage.getItem("atreya_visitor_session_id");
        if (!sessionId) {
          sessionId = crypto.randomUUID();
          sessionStorage.setItem("atreya_visitor_session_id", sessionId);
        }
        await fetch("/api/track-visitor", {
          method: "POST",
          credentials: "same-origin",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "visit", sessionId }),
        });
      } catch {
        console.warn("Analytics ping blocked or failed.");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null; // This component is completely invisible
}
