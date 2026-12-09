import { NextRequest, NextResponse } from "next/server";
import { ClinicalAccessError, getClinicalAccess } from "../../../../lib/clinical/access";
import { getClinicalResearchCatalog } from "../../../../data/diagnosis/researchCatalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(request: NextRequest) {
  try {
    const access = await getClinicalAccess(request);
    return NextResponse.json({
      authenticated: true,
      status: access.status,
      credentialStatus: access.credentialStatus,
      researchAuthorization: access.researchAuthorization,
      applicantType: access.applicantType,
      accessMode: access.accessMode,
      isAdmin: access.user.isAdmin,
      displayName: access.user.name,
      ...(access.status === "verified" && access.applicantType && { catalog: getClinicalResearchCatalog() }),
    }, { headers });
  } catch (error) {
    if (error instanceof ClinicalAccessError) {
      return NextResponse.json(
        { authenticated: false, status: "not_authenticated", error: error.message },
        { status: error.status === 401 ? 200 : error.status, headers }
      );
    }
    console.error("Clinical access status failed:", error);
    return NextResponse.json(
      { authenticated: false, status: "error", error: "Unable to verify clinical access." },
      { status: 500, headers }
    );
  }
}
