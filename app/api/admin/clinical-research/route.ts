import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { AdminAuthError, requireAdmin } from "../../../../lib/auth/admin";
import { BodyLimitError, readBoundedJson } from "../../../../lib/http/bounded-body";
import { getAdminDb } from "../../../../lib/firebase-admin";
import { COLLECTIONS, DATA_SCHEMA_VERSION } from "../../../../lib/data/ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
function respond(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers });
}
function iso(value: unknown) {
  return value instanceof Timestamp ? value.toDate().toISOString() : null;
}
function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function isReviewSource(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && url.hostname.includes(".");
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    await requireAdmin();
    const db = getAdminDb();
    const [usersSnapshot, casesSnapshot] = await Promise.all([
      db.collection(COLLECTIONS.users).limit(300).get(),
      db.collection(COLLECTIONS.clinicalCases).limit(300).get(),
    ]);
    const credentials = usersSnapshot.docs.flatMap((document) => {
      const data = document.data() as Record<string, unknown>;
      if (!data.credentialVerification || typeof data.credentialVerification !== "object") {
        return [];
      }
      const verification = data.credentialVerification as Record<string, unknown>;
      return [{
        userId: document.id,
        displayName: typeof data.displayName === "string" ? data.displayName : "",
        email: typeof data.email === "string" ? data.email : "",
        ...verification,
        submittedAt: iso(verification.submittedAt),
        reviewedAt: iso(verification.reviewedAt),
        researchAuthorization:
          data.researchAuthorization && typeof data.researchAuthorization === "object"
            ? data.researchAuthorization
            : null,
      }];
    });
    const cases = casesSnapshot.docs.map((document) => {
      const data = document.data();
      return {
        id: document.id,
        caseCode: data.caseCode,
        patientReference: data.patientReference,
        clinicianUid: data.clinicianUid,
        clinicianName: data.clinicianName,
        suggestedConditionName: data.suggestedConditionName,
        fitScore: data.fitScore,
        outcome: data.outcome,
        finalDiagnosis: data.finalDiagnosis ?? null,
        confirmationBasis: data.confirmationBasis ?? null,
        testsPerformed: data.testsPerformed ?? null,
        engineVersion: data.engineVersion,
        createdAt: iso(data.createdAt),
        resolvedAt: iso(data.resolvedAt),
      };
    });
    return respond({ credentials, cases });
  } catch (error) {
    if (error instanceof AdminAuthError) return respond({ error: error.message }, error.status);
    console.error("Clinical research admin list failed:", error);
    return respond({ error: "Unable to load clinical research records." }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (request.headers.get("origin") !== request.nextUrl.origin) return respond({ error: "Invalid request origin." }, 403);
    const body = await readBoundedJson(request, 8_192);
    if (!body || typeof body !== "object" || Array.isArray(body)) return respond({ error: "Invalid request." }, 400);
    const data = body as Record<string, unknown>;
    const userId = clean(data.userId, 128);
    const decision = data.decision;
    const reviewNote = clean(data.reviewNote, 500);
    const registrySource = clean(data.registrySource, 500);
    const protocolReference = clean(data.protocolReference, 120);
    const ethicsApprovalReference = clean(data.ethicsApprovalReference, 160);
    const researchSite = clean(data.researchSite, 180);
    const validUntil = clean(data.validUntil, 10);
    const validUntilMs = Date.parse(`${validUntil}T23:59:59.999Z`);
    if (
      !userId || userId.includes("/") ||
      (decision !== "verified" && decision !== "rejected") ||
      reviewNote.length < 3 ||
      (decision === "verified" && (
        !isReviewSource(registrySource) ||
        protocolReference.length < 3 ||
        ethicsApprovalReference.length < 3 ||
        researchSite.length < 3 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(validUntil) ||
        !Number.isFinite(validUntilMs) || validUntilMs <= Date.now()
      ))
    ) {
      return respond({ error: "Verification requires an official registry URL plus a current ethics approval, protocol, research site and future authorization expiry." }, 400);
    }
    const db = getAdminDb();
    const userRef = db.collection(COLLECTIONS.users).doc(userId);
    const auditRef = db.collection(COLLECTIONS.clinicalCredentialReviews).doc();
    const notificationRef = userRef.collection("notifications").doc(auditRef.id);
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(userRef);
      if (!snapshot.exists || !snapshot.data()?.credentialVerification) {
        throw new Error("Credential application not found.");
      }
      transaction.set(userRef, {
        credentialVerification: {
          ...snapshot.data()!.credentialVerification,
          status: decision,
          reviewNote,
          registrySource: registrySource || null,
          reviewedAt: FieldValue.serverTimestamp(),
          reviewedBy: admin.uid,
        },
        updatedAt: FieldValue.serverTimestamp(),
        ...(decision === "verified"
          ? {
              researchAuthorization: {
                status: "approved",
                protocolReference,
                ethicsApprovalReference,
                researchSite,
                validUntil,
                approvedAt: FieldValue.serverTimestamp(),
                approvedBy: admin.uid,
              },
            }
          : {
              researchAuthorization: {
                status: "not_approved",
                updatedAt: FieldValue.serverTimestamp(),
                updatedBy: admin.uid,
              },
            }),
      }, { merge: true });
      transaction.create(auditRef, {
        schemaVersion: DATA_SCHEMA_VERSION,
        targetUid: userId,
        decision,
        reviewNote,
        registrySource: registrySource || null,
        protocolReference: protocolReference || null,
        ethicsApprovalReference: ethicsApprovalReference || null,
        researchSite: researchSite || null,
        validUntil: validUntil || null,
        reviewedBy: admin.uid,
        createdAt: FieldValue.serverTimestamp(),
      });
      transaction.create(notificationRef, {
        title: decision === "verified" ? "Clinical research access verified" : "Credential review needs attention",
        message: decision === "verified"
          ? "Your professional credentials were verified. The diagnostic research workspace is now available."
          : `Your credential application was not approved: ${reviewNote}`,
        type: "credential_review",
        createdAt: FieldValue.serverTimestamp(),
      });
    });
    return respond({ success: true, userId, decision });
  } catch (error) {
    if (error instanceof BodyLimitError) return respond({ error: "Request too large." }, 413);
    if (error instanceof SyntaxError) return respond({ error: "Invalid JSON." }, 400);
    if (error instanceof AdminAuthError) return respond({ error: error.message }, error.status);
    console.error("Credential review failed:", error);
    return respond({ error: "Unable to review credentials." }, 500);
  }
}
