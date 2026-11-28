import "server-only";

import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getAdminAuth } from "../firebase-admin";

export interface VerifiedPaymentUser {
  uid: string;
  email: string | null;
  name: string | null;
}

export class PaymentAuthError extends Error {
  constructor(
    public readonly status: 401 | 403,
    message: string
  ) {
    super(message);
    this.name = "PaymentAuthError";
  }
}

export async function requireAuthenticatedUser(
  request: NextRequest
): Promise<VerifiedPaymentUser> {
  const adminAuth = getAdminAuth();
  const authHeader = request.headers.get("authorization");

  if (authHeader?.startsWith("Bearer ")) {
    const idToken = authHeader.slice(7).trim();

    if (idToken) {
      try {
        const decoded = await adminAuth.verifyIdToken(idToken, true);
        return {
          uid: decoded.uid,
          email: decoded.email ?? null,
          name:
            typeof decoded.name === "string" ? decoded.name : null,
        };
      } catch {
        throw new PaymentAuthError(
          401,
          "Your sign-in session expired. Please sign in again to continue."
        );
      }
    }
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("atreya_session")?.value;

  if (!sessionCookie) {
    throw new PaymentAuthError(
      401,
      "Please sign in to your ATREYA Med account before checkout."
    );
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(
      sessionCookie,
      true
    );
    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      name:
        typeof decoded.name === "string" ? decoded.name : null,
    };
  } catch {
    throw new PaymentAuthError(
      401,
      "Invalid or expired session. Please sign in again."
    );
  }
}
