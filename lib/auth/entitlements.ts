import "server-only";

import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";
import {
  COLLECTIONS,
  type EntitlementGrantSource,
  type EntitlementStatus,
} from "../data/ownership";

export interface ServerEntitlement {
  uid: string;
  active: boolean;
  status: EntitlementStatus | "none" | "expired";
  featureSetId: "pro" | null;
  planId: string | null;
  planName: string | null;
  expiresAt: Date | null;
  grantSource: EntitlementGrantSource | null;
  lastOrderId: string | null;
  lastPaymentId: string | null;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export async function getServerEntitlement(
  uid: string,
  options: { isAdmin?: boolean } = {}
): Promise<ServerEntitlement> {
  if (options.isAdmin) {
    return {
      uid,
      active: true,
      status: "active",
      featureSetId: "pro",
      planId: null,
      planName: "Administrator Access",
      expiresAt: null,
      grantSource: "admin",
      lastOrderId: null,
      lastPaymentId: null,
    };
  }

  const snapshot = await getAdminDb()
    .collection(COLLECTIONS.entitlements)
    .doc(uid)
    .get();

  if (!snapshot.exists) {
    return {
      uid,
      active: false,
      status: "none",
      featureSetId: null,
      planId: null,
      planName: null,
      expiresAt: null,
      grantSource: null,
      lastOrderId: null,
      lastPaymentId: null,
    };
  }

  const data = snapshot.data() ?? {};
  const storedStatus = optionalString(data.status) as EntitlementStatus | null;
  const expiresAt =
    data.expiresAt instanceof Timestamp ? data.expiresAt.toDate() : null;
  const notExpired = !expiresAt || expiresAt.getTime() > Date.now();
  const active = storedStatus === "active" && notExpired;

  return {
    uid,
    active,
    status: active
      ? "active"
      : storedStatus === "active" && !notExpired
      ? "expired"
      : storedStatus ?? "none",
    featureSetId: active && data.featureSetId === "pro" ? "pro" : null,
    planId: optionalString(data.planId),
    planName: optionalString(data.planName),
    expiresAt,
    grantSource: optionalString(data.grantSource) as EntitlementGrantSource | null,
    lastOrderId: optionalString(data.lastOrderId),
    lastPaymentId: optionalString(data.lastPaymentId),
  };
}

export async function requireActiveEntitlement(
  uid: string,
  options: { isAdmin?: boolean } = {}
): Promise<ServerEntitlement> {
  const entitlement = await getServerEntitlement(uid, options);
  if (!entitlement.active) {
    throw new EntitlementError(entitlement.status);
  }
  return entitlement;
}

export class EntitlementError extends Error {
  readonly status = 403;

  constructor(public readonly reason: ServerEntitlement["status"]) {
    super(
      reason === "expired"
        ? "Your Pro pass has expired."
        : "An active Pro pass is required."
    );
    this.name = "EntitlementError";
  }
}
