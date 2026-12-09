import { NextRequest, NextResponse } from "next/server";
import { BodyLimitError, readBoundedJson } from "../../../../lib/http/bounded-body";
import { ClinicalAccessError, requireVerifiedClinician } from "../../../../lib/clinical/access";
import { runDiagnosisEngine } from "../../../../lib/clinical/diagnosis-engine";
import { consumeRateLimit } from "../../../../lib/http/rate-limit";
import type { SystemClusterId } from "../../../../data/diagnosisDatabase";
import { CLINICAL_LEGAL_NOTICE_VERSION } from "../../../../lib/clinical/legal";
import { isClinicalSafetySelection } from "../../../../data/diagnosis/clinicalSafety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const validClusters = new Set<SystemClusterId>([
  "joints", "gi", "fever", "respiratory", "head", "skin", "urinary", "cardiometabolic",
]);

function respond(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get("origin") !== request.nextUrl.origin) {
      return respond({ error: "Invalid request origin." }, 403);
    }
    const clinician = await requireVerifiedClinician(request);
    const rate = await consumeRateLimit({
      namespace: "clinical-diagnose",
      identifier: clinician.uid,
      limit: 60,
      windowSeconds: 60,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many research-engine requests. Please wait and try again." },
        { status: 429, headers: { "Cache-Control": "private, no-store", "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }
    const body = await readBoundedJson(request, 8_192);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return respond({ error: "Invalid request." }, 400);
    }
    const data = body as Record<string, unknown>;
    const safetyAlertIds = data.safetyAlertIds ?? [];
    if (
      typeof data.cluster !== "string" ||
      !validClusters.has(data.cluster as SystemClusterId) ||
      !Array.isArray(data.selectedFilterIds) ||
      data.selectedFilterIds.length > 30 ||
      !data.selectedFilterIds.every((item) => typeof item === "string" && item.length <= 100) ||
      !isClinicalSafetySelection(safetyAlertIds) ||
      data.researchAttestation !== true ||
      data.legalNoticeVersion !== CLINICAL_LEGAL_NOTICE_VERSION
    ) {
      return respond({ error: "Choose valid findings and accept the current clinical research restrictions." }, 400);
    }
    return respond(runDiagnosisEngine({
      cluster: data.cluster as Exclude<SystemClusterId, "all">,
      selectedFilterIds: data.selectedFilterIds as string[],
      safetyAlertIds,
    }));
  } catch (error) {
    if (error instanceof BodyLimitError) return respond({ error: "Request too large." }, 413);
    if (error instanceof SyntaxError) return respond({ error: "Invalid JSON." }, 400);
    if (error instanceof ClinicalAccessError) return respond({ error: error.message }, error.status);
    console.error("Clinical diagnostic engine failed:", error);
    return respond({ error: "Unable to run the research engine." }, 500);
  }
}
