"use client";

import type { ProductEvent } from "./events";
import { AYURVEDA_BASICS_EVENTS, AYURVEDA_BASICS_ID, AYURVEDA_BASICS_PATH, type AyurvedaBasicsCampaign, type AyurvedaBasicsMetric } from "./ayurveda-basics";

export const ayurvedaBasicsMetricsEnabled = process.env.NEXT_PUBLIC_AYURVEDA_BASICS_METRICS_ENABLED !== "false";

export function trackProductEvent(event: ProductEvent): void {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true") return;
  sendProductEvent(event);
}

function ayurvedaBasicsEvent(metric: AyurvedaBasicsMetric, campaign?: AyurvedaBasicsCampaign): ProductEvent {
  return { name: AYURVEDA_BASICS_EVENTS[metric], route: AYURVEDA_BASICS_PATH, contentId: AYURVEDA_BASICS_ID, campaign };
}

export function trackAyurvedaBasics(metric: Exclude<AyurvedaBasicsMetric, "interest">, campaign?: AyurvedaBasicsCampaign): void {
  if (ayurvedaBasicsMetricsEnabled) sendProductEvent(ayurvedaBasicsEvent(metric, campaign));
}

export async function recordDinacharyaInterest(campaign?: AyurvedaBasicsCampaign): Promise<boolean> {
  if (!ayurvedaBasicsMetricsEnabled) return false;
  try {
    return (await postProductEvent(JSON.stringify(ayurvedaBasicsEvent("interest", campaign)))).ok;
  } catch {
    return false;
  }
}

function sendProductEvent(event: ProductEvent): void {
  const body = JSON.stringify(event);
  try {
    if (navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) {
      return;
    }
  } catch { /* fall through to fetch */ }
  void postProductEvent(body).catch(() => undefined);
}

function postProductEvent(body: string) {
  return fetch("/api/events", {
    method: "POST",
    credentials: "same-origin",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body,
  });
}
