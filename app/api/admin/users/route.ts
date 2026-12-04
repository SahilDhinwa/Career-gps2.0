
import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import {
  AdminAuthError,
  requireAdmin,
} from "../../../../lib/auth/admin";
import {
  getAdminAuth,
  getAdminDb,
} from "../../../../lib/firebase-admin";
import { BodyLimitError, readBoundedJson } from "../../../../lib/http/bounded-body";
import { COLLECTIONS, DATA_SCHEMA_VERSION } from "../../../../lib/data/ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function respond(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: HEADERS,
  });
}

function handleError(error: unknown) {
  if (error instanceof AdminAuthError) {
    return respond({ error: error.message }, error.status);
  }

  console.error("Admin users API error:", error);

  return respond(
    { error: "Internal server error." },
    500
  );
}

function validUserId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    value !== "." &&
    value !== ".." &&
    !value.includes("/")
  );
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const cursor = request.nextUrl.searchParams.get("cursor");

    if (cursor !== null && !validUserId(cursor)) {
      return respond({ error: "Invalid cursor." }, 400);
    }

    const database = getAdminDb();

    let query = database
      .collection("users")
      .orderBy("__name__")
      .limit(51);

    if (cursor) {
      query = query.startAfter(cursor);
    }

    const snapshot = await query.get();
    const page = snapshot.docs.slice(0, 50);
    const entitlementSnapshots = page.length
      ? await database.getAll(
          ...page.map((document) =>
            database.collection(COLLECTIONS.entitlements).doc(document.id),
          ),
        )
      : [];
    const entitlements = new Map(
      entitlementSnapshots.map((document) => [document.id, document.data()]),
    );

    const users = page.map((document) => {
      const data = document.data();
      const entitlement = entitlements.get(document.id);
      const expiresAt = entitlement?.expiresAt instanceof Timestamp
        ? entitlement.expiresAt.toDate().toISOString()
        : null;
      const isPremium =
        entitlement?.status === "active" &&
        (entitlement?.unlimited === true ||
          (entitlement?.expiresAt instanceof Timestamp &&
            entitlement.expiresAt.toMillis() > Date.now()));

      return {
        id: document.id,
        displayName:
          typeof data.displayName === "string"
            ? data.displayName
            : "",
        email:
          typeof data.email === "string"
            ? data.email
            : "",
        photoURL:
          typeof data.photoURL === "string"
            ? data.photoURL
            : "",
        isPremium,
        entitlement: {
          status: typeof entitlement?.status === "string" ? entitlement.status : "none",
          planId: typeof entitlement?.planId === "string" ? entitlement.planId : null,
          expiresAt,
          unlimited: entitlement?.unlimited === true,
        },
      };
    });

    return respond({
      users,
      nextCursor:
        snapshot.docs.length > 50
          ? page[page.length - 1].id
          : null,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (
      !request.headers.get("origin") ||
      request.headers.get("origin") !== request.nextUrl.origin
    ) {
      return respond(
        { error: "Invalid request origin." },
        403
      );
    }

    if (
      !request.headers
        .get("content-type")
        ?.toLowerCase()
        .startsWith("application/json")
    ) {
      return respond(
        { error: "JSON content required." },
        415
      );
    }

    let body: unknown;

    try {
      body = await readBoundedJson(request, 4_096);
    } catch (error) {
      if (error instanceof BodyLimitError) return respond({ error: "Request too large." }, 413);
      return respond({ error: "Invalid JSON." }, 400);
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return respond({ error: "Invalid request." }, 400);
    }

    const data = body as Record<string, unknown>;

    if (
      !validUserId(data.userId) ||
      !["grant_until", "grant_unlimited", "extend", "revoke"].includes(String(data.operation)) ||
      typeof data.reason !== "string" ||
      data.reason.trim().length < 3 ||
      data.reason.length > 500
    ) {
      return respond(
        { error: "Invalid premium update." },
        400
      );
    }

    const userId = data.userId;
    const operation = data.operation as "grant_until" | "grant_unlimited" | "extend" | "revoke";
    const reason = data.reason.trim();
    const requestedDays = typeof data.days === "number" ? data.days : NaN;
    const untilMs = typeof data.until === "string"
      ? Date.parse(data.until)
      : Number.isInteger(requestedDays) && requestedDays >= 1 && requestedDays <= 366
      ? Date.now() + requestedDays * 86_400_000
      : NaN;
    const extendDays = typeof data.days === "number" ? data.days : NaN;
    if (operation === "grant_until" && (!Number.isFinite(untilMs) || untilMs <= Date.now())) {
      return respond({ error: "A future grant expiry is required." }, 400);
    }
    if (operation === "extend" && (!Number.isInteger(extendDays) || extendDays < 1 || extendDays > 366)) {
      return respond({ error: "Extension must be between 1 and 366 days." }, 400);
    }

    if (userId === admin.uid) {
      return respond(
        { error: "Cannot modify your own premium status." },
        403
      );
    }

    // Firebase custom claims are authoritative.
    let targetAuthUser;

    try {
      targetAuthUser = await getAdminAuth().getUser(userId);
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "auth/user-not-found"
      ) {
        return respond({ error: "User not found." }, 404);
      }

      throw error;
    }

    if (targetAuthUser.customClaims?.admin === true) {
      return respond(
        { error: "Administrator accounts are protected." },
        403
      );
    }

    const database = getAdminDb();
    const entitlementRef = database.collection(COLLECTIONS.entitlements).doc(userId);
    const auditRef = database.collection("entitlement_events").doc();
    const notificationRef = database.collection("users").doc(userId).collection("notifications").doc(auditRef.id);

    const result = await database.runTransaction(
      async (transaction) => {
        const snapshot = await transaction.get(entitlementRef);
        const previous = snapshot.data() || null;
        const existingExpiryMs =
          previous?.expiresAt instanceof Timestamp ? previous.expiresAt.toMillis() : 0;
        const base = Math.max(Date.now(), existingExpiryMs);
        const nextExpiryMs = operation === "grant_until"
          ? untilMs
          : operation === "extend"
          ? base + extendDays * 86_400_000
          : null;
        const status = operation === "revoke" ? "revoked" : "active";

        transaction.set(entitlementRef, {
          uid: userId,
          schemaVersion: DATA_SCHEMA_VERSION,
          status,
          featureSetId: operation === "revoke" ? FieldValue.delete() : "pro",
          planId: operation === "revoke" ? FieldValue.delete() : "manual",
          planName: operation === "revoke" ? FieldValue.delete() : "Manual Pro grant",
          unlimited: operation === "grant_unlimited",
          expiresAt: nextExpiryMs ? Timestamp.fromMillis(nextExpiryMs) : FieldValue.delete(),
          grantSource: "admin",
          updatedAt: FieldValue.serverTimestamp(),
          updatedBy: admin.uid,
          reason,
        }, { merge: true });

        transaction.create(auditRef, {
          schemaVersion: DATA_SCHEMA_VERSION,
          action: operation,
          actorUid: admin.uid,
          targetUid: userId,
          reason,
          previous,
          resultingStatus: status,
          resultingExpiresAt: nextExpiryMs ? Timestamp.fromMillis(nextExpiryMs) : null,
          createdAt: FieldValue.serverTimestamp(),
        });
        transaction.create(notificationRef, {
          title: operation === "revoke" ? "Pro access revoked" : "Pro access updated",
          message: operation === "revoke"
            ? "An administrator revoked your Pro access. Contact support if you believe this is an error."
            : operation === "grant_unlimited"
            ? "An administrator granted unlimited Pro access to your account."
            : `An administrator updated your Pro access${nextExpiryMs ? ` until ${new Date(nextExpiryMs).toISOString().slice(0, 10)}` : ""}.`,
          type: "entitlement_admin_change",
          createdAt: FieldValue.serverTimestamp(),
        });

        return { status, expiresAt: nextExpiryMs ? new Date(nextExpiryMs).toISOString() : null };
      }
    );

    return respond({
      success: true,
      userId,
      operation,
      entitlement: result,
    });
  } catch (error) {
    return handleError(error);
  }
}
