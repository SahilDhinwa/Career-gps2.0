import { NextRequest, NextResponse } from "next/server";
import { bamsPdfUrl, getPrivateAsset } from "../../../../lib/content/private-assets";

export async function GET(request: NextRequest, { params }: { params: Promise<{ asset: string }> }) {
  const asset = getPrivateAsset((await params).asset);
  if (!asset || asset.rightsStatus !== "verified") {
    return NextResponse.json({ error: "This resource is not available." }, { status: 404 });
  }

  return NextResponse.redirect(new URL(bamsPdfUrl(asset), request.url), 307);
}
