import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "../../../lib/firebase-admin";
import { requireAuthenticatedUser, PaymentAuthError } from "../../../lib/auth/payment-user";
import { BodyLimitError, readBoundedJson } from "../../../lib/http/bounded-body";
import { DATA_SCHEMA_VERSION } from "../../../lib/data/ownership";
import { isAccountAudience, isClinicalAccountAudience } from "../../../lib/auth/audience";
import { parseClinicalCredential } from "../../../lib/clinical/credentials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const body = await readBoundedJson(request, 4_096);
    const preferredName =
      body && typeof body === "object" && "displayName" in body
        ? String((body as Record<string, unknown>).displayName || "").trim()
        : "";
    const requestedAudience =
      body && typeof body === "object" && "audience" in body
        ? (body as Record<string, unknown>).audience
        : undefined;
    const requestedCredential =
      body && typeof body === "object" && "credential" in body
        ? (body as Record<string, unknown>).credential
        : undefined;
    if (preferredName.length > 100) return reply({ error: "Display name is too long." }, 400);
    if (requestedAudience !== undefined && !isAccountAudience(requestedAudience)) {
      return reply({ error: "Invalid learning audience." }, 400);
    }
    const credential = isClinicalAccountAudience(requestedAudience)
      ? parseClinicalCredential(requestedCredential, requestedAudience)
      : undefined;
    if (isClinicalAccountAudience(requestedAudience) && !credential) {
      return reply({ error: "Complete professional credentials are required." }, 400);
    }

    const authUser = await getAdminAuth().getUser(user.uid);
    if (authUser.disabled) return reply({ error: "Account disabled." }, 403);
    const ref = getAdminDb().collection("users").doc(user.uid);
    const created = await getAdminDb().runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (snapshot.exists) {
        const existing = snapshot.data();
        const maySubmitCredential = Boolean(
          credential &&
          existing?.credentialVerification?.status !== "verified"
        );
        if (requestedAudience) {
          transaction.set(ref, {
            audience: requestedAudience,
            audienceVersion: 1,
            audienceSelectedAt: FieldValue.serverTimestamp(),
            ...(maySubmitCredential
              ? {
                  credentialVerification: {
                    status: "pending",
                    ...credential!,
                    submittedAt: FieldValue.serverTimestamp(),
                  },
                }
              : {}),
            updatedAt: FieldValue.serverTimestamp(),
          }, { merge: true });
        }
        return false;
      }
      transaction.create(ref, {
        uid: user.uid,
        email: authUser.email ?? null,
        displayName: preferredName || authUser.displayName || "ATREYA Scholar",
        schemaVersion: DATA_SCHEMA_VERSION,
        ...(requestedAudience
          ? {
              audience: requestedAudience,
              audienceVersion: 1,
              audienceSelectedAt: FieldValue.serverTimestamp(),
              ...(credential
                ? {
                    credentialVerification: {
                      status: "pending",
                      ...credential,
                      submittedAt: FieldValue.serverTimestamp(),
                    },
                  }
                : {}),
            }
          : {}),
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return true;
    });
    return reply({ success: true, created }, created ? 201 : 200);
  } catch (error) {
    if (error instanceof PaymentAuthError) return reply({ error: error.message }, error.status);
    if (error instanceof BodyLimitError) return reply({ error: "Request too large." }, 413);
    if (error instanceof SyntaxError) return reply({ error: "Invalid JSON." }, 400);
    console.error("Profile creation failed:", error);
    return reply({ error: "Unable to initialize profile." }, 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser(request);
    const body = await readBoundedJson(request, 4_096);
    if (!body || typeof body !== "object") return reply({ error: "Invalid request." }, 400);
    const data = body as Record<string, unknown>;
    if (data.operation !== "profile_image") return reply({ error: "Invalid operation." }, 400);
    const objectPath = String(data.objectPath || "");
    const width = Number(data.width);
    const height = Number(data.height);
    const contentType = String(data.contentType || "");
    if (
      objectPath !== `profile-images/${user.uid}/avatar.jpg` ||
      !Number.isInteger(width) || width < 1 || width > 250 ||
      !Number.isInteger(height) || height < 1 || height > 250 ||
      contentType !== "image/jpeg"
    ) return reply({ error: "Invalid image metadata." }, 400);

    const version = Date.now();
    await getAdminDb().collection("users").doc(user.uid).set({
      photoURL: `/api/profile/image?v=${version}`,
      photoObject: objectPath,
      photoWidth: width,
      photoHeight: height,
      photoContentType: contentType,
      photoVersion: version,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return reply({ success: true, photoURL: `/api/profile/image?v=${version}` });
  } catch (error) {
    if (error instanceof PaymentAuthError) return reply({ error: error.message }, error.status);
    if (error instanceof BodyLimitError) return reply({ error: "Request too large." }, 413);
    if (error instanceof SyntaxError) return reply({ error: "Invalid JSON." }, 400);
    console.error("Profile image metadata update failed:", error);
    return reply({ error: "Unable to save profile image." }, 500);
  }
}
