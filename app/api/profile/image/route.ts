import { NextRequest, NextResponse } from "next/server";
import { getAdminBucket, getAdminDb } from "../../../../lib/firebase-admin";
import { requireAuthenticatedUser, PaymentAuthError } from "../../../../lib/auth/payment-user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const profile = await getAdminDb().collection("users").doc(user.uid).get();
    const objectPath = profile.data()?.photoObject;
    if (typeof objectPath !== "string" || objectPath !== `profile-images/${user.uid}/avatar.jpg`) {
      return NextResponse.json({ error: "Profile image not found." }, { status: 404 });
    }
    const [url] = await getAdminBucket().file(objectPath).getSignedUrl({
      action: "read",
      expires: Date.now() + 5 * 60_000,
    });
    return NextResponse.redirect(url, {
      status: 307,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (error instanceof PaymentAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Profile image delivery failed:", error);
    return NextResponse.json({ error: "Unable to load profile image." }, { status: 500 });
  }
}
