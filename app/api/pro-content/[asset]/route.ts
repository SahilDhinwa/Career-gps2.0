import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser, PaymentAuthError } from "../../../../lib/auth/payment-user";
import { EntitlementError, requireActiveEntitlement } from "../../../../lib/auth/entitlements";
import { getPrivateAsset } from "../../../../lib/content/private-assets";
import { getAdminBucket } from "../../../../lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ asset: string }> }
) {
  try {
    const { asset: assetSlug } = await params;
    const user = await requireAuthenticatedUser(request);
    await requireActiveEntitlement(user.uid, { isAdmin: user.isAdmin });

    const asset = getPrivateAsset(assetSlug);
    if (!asset || asset.rightsStatus !== "verified") {
      return NextResponse.json(
        { error: "This resource is not available." },
        { status: 404, headers: NO_STORE }
      );
    }

    const file = getAdminBucket().file(`pro-content/${asset.objectPath}`);
    const [exists] = await file.exists();
    if (!exists) {
      return NextResponse.json(
        { error: "This resource has not been migrated to protected storage." },
        { status: 503, headers: NO_STORE }
      );
    }

    const [signedUrl] = await file.getSignedUrl({
      action: "read",
      expires: Date.now() + 5 * 60 * 1000,
      responseDisposition: `inline; filename*=UTF-8''${encodeURIComponent(asset.title)}.pdf`,
      responseType: "application/pdf",
    });

    return NextResponse.redirect(signedUrl, {
      status: 307,
      headers: NO_STORE,
    });
  } catch (error) {
    if (error instanceof PaymentAuthError || error instanceof EntitlementError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: NO_STORE }
      );
    }
    console.error("Protected content delivery failed:", error);
    return NextResponse.json(
      { error: "Protected content is temporarily unavailable." },
      { status: 503, headers: NO_STORE }
    );
  }
}
