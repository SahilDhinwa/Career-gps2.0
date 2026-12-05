import { NextRequest, NextResponse } from "next/server";
import { getServerEntitlement } from "../../../../lib/auth/entitlements";
import { PaymentAuthError, requireAuthenticatedUser } from "../../../../lib/auth/payment-user";
import { COLLECTIONS } from "../../../../lib/data/ownership";
import { getAdminDb } from "../../../../lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const [profileSnapshot, entitlement] = await Promise.all([
      getAdminDb().collection(COLLECTIONS.users).doc(user.uid).get(),
      getServerEntitlement(user.uid, { isAdmin: user.isAdmin }),
    ]);
    const profile = profileSnapshot.data() ?? {};

    return NextResponse.json(
      {
        authenticated: true,
        profile: {
          uid: user.uid,
          email: typeof profile.email === "string" ? profile.email : user.email,
          displayName: typeof profile.displayName === "string" ? profile.displayName : user.name,
          photoURL: typeof profile.photoURL === "string" ? profile.photoURL : null,
          audience: typeof profile.audience === "string" ? profile.audience : null,
          credentialVerification:
            profile.credentialVerification &&
            typeof profile.credentialVerification === "object"
              ? {
                  status:
                    typeof profile.credentialVerification.status === "string"
                      ? profile.credentialVerification.status
                      : "pending",
                  applicantType:
                    typeof profile.credentialVerification.applicantType === "string"
                      ? profile.credentialVerification.applicantType
                      : null,
                }
              : null,
        },
        role: user.isAdmin ? "admin" : "user",
        entitlement: {
          active: entitlement.active,
          status: entitlement.status,
          featureSetId: entitlement.featureSetId,
          planId: entitlement.planId,
          planName: entitlement.planName,
          expiresAt: entitlement.expiresAt?.toISOString() ?? null,
          lastOrderId: entitlement.lastOrderId,
          lastPaymentId: entitlement.lastPaymentId,
        },
      },
      { headers: HEADERS }
    );
  } catch (error) {
    if (error instanceof PaymentAuthError) {
      return NextResponse.json(
        { authenticated: false, error: error.message },
        { status: error.status === 401 ? 200 : error.status, headers: HEADERS }
      );
    }
    console.error("Session summary failed:", error);
    return NextResponse.json(
      { authenticated: false, error: "Session verification failed." },
      { status: 500, headers: HEADERS }
    );
  }
}
