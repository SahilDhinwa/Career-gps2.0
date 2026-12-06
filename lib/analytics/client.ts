"use client";

import type { ProductEvent } from "./events";
import { AYURVEDA_BASICS_EVENTS, AYURVEDA_BASICS_ID, AYURVEDA_BASICS_PATH, type AyurvedaBasicsMetric } from "./ayurveda-basics";

export function trackProductEvent(event: ProductEvent): void {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true") return;
  sendProductEvent(event);
}

export function trackAyurvedaBasics(metric: AyurvedaBasicsMetric): void {
  if (process.env.NEXT_PUBLIC_AYURVEDA_BASICS_METRICS_ENABLED === "false") return;
  sendProductEvent({ name: AYURVEDA_BASICS_EVENTS[metric], route: AYURVEDA_BASICS_PATH, contentId: AYURVEDA_BASICS_ID });
}

function sendProductEvent(event: ProductEvent): void {
  const body = JSON.stringify(event);
  try {
    if (navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) {
      return;
    }
  } catch { /* fall through to fetch */ }
  void fetch("/api/events", {
    method: "POST",
    credentials: "same-origin",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body,
  }).catch(() => undefined);
}
