import { NextResponse } from "next/server";
import { getAdminConditionDirectory } from "../../../../data/diagnosis/serverDatabase";
import { AdminAuthError } from "../../../../lib/auth/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET() {
  try {
    return NextResponse.json(await getAdminConditionDirectory(), { headers });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: "Sign in as an admin to view the condition directory." }, { status: error.status, headers });
    }

    console.error("Unable to load the admin condition directory:", error);
    return NextResponse.json({ error: "The condition directory is temporarily unavailable." }, { status: 500, headers });
  }
}
