import "server-only";

import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getAdminAuth } from "../firebase-admin";

export interface VerifiedPaymentUser {
  uid: string;
  email: string | null;
  name: string | null;
  isAdmin: boolean;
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
  const authHeader = request.headers.get("authorization");

  if (authHeader?.startsWith("Bearer ")) {
    const idToken = authHeader.slice(7).trim();

    if (idToken) {
      try {
        const adminAuth = getAdminAuth();
        const decoded = await adminAuth.verifyIdToken(idToken, true);
        const account = await adminAuth.getUser(decoded.uid);
        if (account.disabled) {
          throw new PaymentAuthError(403, "This account has been disabled.");
        }
        return {
          uid: decoded.uid,
          email: account.email ?? decoded.email ?? null,
          name: account.displayName ?? (typeof decoded.name === "string" ? decoded.name : null),
          isAdmin: account.customClaims?.admin === true,
        };
      } catch (error) {
        if (error instanceof PaymentAuthError) throw error;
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
    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifySessionCookie(
      sessionCookie,
      true
    );
    const account = await adminAuth.getUser(decoded.uid);
    if (account.disabled) {
      throw new PaymentAuthError(403, "This account has been disabled.");
    }
    return {
      uid: decoded.uid,
      email: account.email ?? decoded.email ?? null,
      name: account.displayName ?? (typeof decoded.name === "string" ? decoded.name : null),
      isAdmin: account.customClaims?.admin === true,
    };
  } catch (error) {
    if (error instanceof PaymentAuthError) throw error;
    throw new PaymentAuthError(
      401,
      "Invalid or expired session. Please sign in again."
    );
  }
}
