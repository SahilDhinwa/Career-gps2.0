import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { BodyLimitError, readBoundedJson } from "../../../../lib/http/bounded-body";
import { ClinicalAccessError, requireVerifiedClinician } from "../../../../lib/clinical/access";
import { runDiagnosisEngine } from "../../../../lib/clinical/diagnosis-engine";
import { getAdminDb } from "../../../../lib/firebase-admin";
import { COLLECTIONS, DATA_SCHEMA_VERSION } from "../../../../lib/data/ownership";
import { consumeRateLimit } from "../../../../lib/http/rate-limit";
import type { SystemClusterId } from "../../../../data/diagnosisDatabase";
import { CLINICAL_LEGAL_NOTICE_VERSION } from "../../../../lib/clinical/legal";
import { isCodedPatientReference } from "../../../../lib/clinical/patient-reference";
import { isClinicalSafetySelection } from "../../../../data/diagnosis/clinicalSafety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const validClusters = new Set(["joints", "gi", "fever", "respiratory", "head", "skin", "urinary", "cardiometabolic"]);
const validOutcomeBasis = new Set(["test_results", "clinical_followup", "specialist_review", "other"]);

function respond(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers });
}

function iso(value: unknown) {
  return value instanceof Timestamp ? value.toDate().toISOString() : null;
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET(request: NextRequest) {
  try {
    const clinician = await requireVerifiedClinician(request);
    const snapshot = await getAdminDb()
      .collection(COLLECTIONS.clinicalCases)
      .where("clinicianUid", "==", clinician.uid)
      .limit(100)
      .get();
    const cases = snapshot.docs
      .map((document) => {
        const data = document.data();
        return {
          id: document.id,
          caseCode: data.caseCode,
          patientReference: data.patientReference,
          suggestedConditionName: data.suggestedConditionName,
          fitScore: data.fitScore,
          outcome: data.outcome,
          finalDiagnosis: data.finalDiagnosis ?? null,
          confirmationBasis: data.confirmationBasis ?? null,
          testsPerformed: data.testsPerformed ?? null,
          createdAt: iso(data.createdAt),
          resolvedAt: iso(data.resolvedAt),
        };
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return respond({ cases });
  } catch (error) {
    if (error instanceof ClinicalAccessError) return respond({ error: error.message }, error.status);
    console.error("Clinical cases list failed:", error);
    return respond({ error: "Unable to load research cases." }, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get("origin") !== request.nextUrl.origin) return respond({ error: "Invalid request origin." }, 403);
    const clinician = await requireVerifiedClinician(request);
    const rate = await consumeRateLimit({
      namespace: "clinical-case-create",
      identifier: clinician.uid,
      limit: 30,
      windowSeconds: 3_600,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Case-creation limit reached. Please wait before adding more records." },
        { status: 429, headers: { ...headers, "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }
    const body = await readBoundedJson(request, 12_000);
    if (!body || typeof body !== "object" || Array.isArray(body)) return respond({ error: "Invalid request." }, 400);
    const data = body as Record<string, unknown>;
    const cluster = clean(data.cluster, 40);
    const selectedFilterIds = data.selectedFilterIds;
    const safetyAlertIds = data.safetyAlertIds ?? [];
    const patientReference = typeof data.patientReference === "string" ? data.patientReference.trim() : "";
    if (
      !validClusters.has(cluster) ||
      !Array.isArray(selectedFilterIds) ||
      selectedFilterIds.length > 30 ||
      !selectedFilterIds.every((item) => typeof item === "string" && item.length <= 100) ||
      !isClinicalSafetySelection(safetyAlertIds) ||
      !isCodedPatientReference(patientReference) ||
      data.researchConsent !== true ||
      data.researchAttestation !== true ||
      data.legalNoticeVersion !== CLINICAL_LEGAL_NOTICE_VERSION
    ) {
      return respond({ error: "A coded patient reference and recorded research consent are required." }, 400);
    }
    const engine = runDiagnosisEngine({
      cluster: cluster as Exclude<SystemClusterId, "all">,
      selectedFilterIds,
      safetyAlertIds,
    });
    if (!engine.candidate || engine.candidate.id !== data.candidateId) {
      return respond({ error: engine.insufficientReason || "The candidate changed. Run the engine again before saving." }, 409);
    }
    const ref = getAdminDb().collection(COLLECTIONS.clinicalCases).doc();
    const caseCode = `AT-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${ref.id.slice(0, 6).toUpperCase()}`;
    await ref.create({
      schemaVersion: DATA_SCHEMA_VERSION,
      caseCode,
      patientReference,
      clinicianUid: clinician.uid,
      clinicianName: clinician.name ?? "Verified clinician",
      clinicianType: clinician.applicantType,
      accessMode: clinician.accessMode,
      cluster,
      selectedFilterIds,
      suggestedConditionId: engine.candidate.id,
      suggestedConditionName: engine.candidate.name,
      fitScore: engine.candidate.fitScore,
      engineVersion: engine.candidate.engineVersion,
      runnerUpIds: engine.runnerUpIds,
      outcome: "pending",
      researchConsentRecorded: true,
      clinicianResearchAttestation: true,
      legalNoticeVersion: CLINICAL_LEGAL_NOTICE_VERSION,
      containsDirectIdentifiers: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return respond({ success: true, case: {
      id: ref.id, caseCode, patientReference,
      suggestedConditionName: engine.candidate.name,
      fitScore: engine.candidate.fitScore, outcome: "pending",
    } }, 201);
  } catch (error) {
    if (error instanceof BodyLimitError) return respond({ error: "Request too large." }, 413);
    if (error instanceof SyntaxError) return respond({ error: "Invalid JSON." }, 400);
    if (error instanceof ClinicalAccessError) return respond({ error: error.message }, error.status);
    console.error("Clinical case creation failed:", error);
    return respond({ error: "Unable to save the research case." }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (request.headers.get("origin") !== request.nextUrl.origin) return respond({ error: "Invalid request origin." }, 403);
    const clinician = await requireVerifiedClinician(request);
    const rate = await consumeRateLimit({
      namespace: "clinical-case-outcome",
      identifier: clinician.uid,
      limit: 60,
      windowSeconds: 3_600,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Outcome-update limit reached. Please wait and try again." },
        { status: 429, headers: { ...headers, "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }
    const body = await readBoundedJson(request, 12_000);
    if (!body || typeof body !== "object" || Array.isArray(body)) return respond({ error: "Invalid request." }, 400);
    const data = body as Record<string, unknown>;
    const caseId = clean(data.caseId, 128);
    const outcome = data.outcome;
    const confirmationBasis = clean(data.confirmationBasis, 40);
    const finalDiagnosis = clean(data.finalDiagnosis, 160);
    const testsPerformed = clean(data.testsPerformed, 800);
    if (
      !caseId || caseId.includes("/") ||
      (outcome !== "confirmed" && outcome !== "rejected") ||
      !validOutcomeBasis.has(confirmationBasis) ||
      finalDiagnosis.length < 2 || testsPerformed.length < 2
    ) {
      return respond({ error: "Outcome, final diagnosis, confirmation basis and test/follow-up evidence are required." }, 400);
    }
    const ref = getAdminDb().collection(COLLECTIONS.clinicalCases).doc(caseId);
    await getAdminDb().runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) throw new ClinicalAccessError(403, "Case not found.");
      const existing = snapshot.data()!;
      if (existing.clinicianUid !== clinician.uid || existing.outcome !== "pending") {
        throw new ClinicalAccessError(403, "This case cannot be changed.");
      }
      transaction.update(ref, {
        outcome,
        finalDiagnosis,
        confirmationBasis,
        testsPerformed,
        resolvedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
    return respond({ success: true, caseId, outcome });
  } catch (error) {
    if (error instanceof BodyLimitError) return respond({ error: "Request too large." }, 413);
    if (error instanceof SyntaxError) return respond({ error: "Invalid JSON." }, 400);
    if (error instanceof ClinicalAccessError) return respond({ error: error.message }, error.status);
    console.error("Clinical case outcome failed:", error);
    return respond({ error: "Unable to record the clinical outcome." }, 500);
  }
}
