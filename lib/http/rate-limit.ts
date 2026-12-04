import "server-only";

import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";

interface RateLimitOptions {
  namespace: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function privacyHash(value: string): string {
  const secret =
    process.env.RATE_LIMIT_SALT ||
    process.env.FIREBASE_PROJECT_ID ||
    "atreya-local-rate-limit";
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function trustedClientSignal(request: NextRequest): string {
  const forwarded =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("x-forwarded-for") ||
    request.headers.get("cf-connecting-ip") ||
    "unknown";
  return forwarded.split(",")[0].trim().slice(0, 64) || "unknown";
}

export async function consumeRateLimit({
  namespace,
  identifier,
  limit,
  windowSeconds,
}: RateLimitOptions): Promise<RateLimitResult> {
  const nowMs = Date.now();
  const windowMs = windowSeconds * 1000;
  const bucket = Math.floor(nowMs / windowMs);
  const key = `${namespace}:${privacyHash(identifier)}:${bucket}`;
  const ref = getAdminDb().collection("rate_limits").doc(key);

  return getAdminDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const count = Number(snapshot.data()?.count || 0);
    const next = count + 1;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil(((bucket + 1) * windowMs - nowMs) / 1000),
    );

    transaction.set(
      ref,
      {
        namespace,
        count: next,
        expiresAt: Timestamp.fromMillis((bucket + 2) * windowMs),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    return {
      allowed: next <= limit,
      remaining: Math.max(0, limit - next),
      retryAfterSeconds,
    };
  });
}
