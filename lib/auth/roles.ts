import "server-only";

import { cookies } from "next/headers";
import { getAdminAuth } from "../firebase-admin";

export type PrivilegedRole = "admin" | "reviewer";

export interface VerifiedPrincipal {
  uid: string;
  email: string | null;
  roles: ReadonlySet<PrivilegedRole>;
}

export class RoleAuthError extends Error {
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
    this.name = "RoleAuthError";
  }
}

export async function requireLivePrincipal(
  requiredRoles: readonly PrivilegedRole[] = [],
): Promise<VerifiedPrincipal> {
  const sessionCookie = (await cookies()).get("atreya_session")?.value;
  if (!sessionCookie) throw new RoleAuthError(401, "Authentication required.");

  const auth = getAdminAuth();
  let decoded;
  try {
    decoded = await auth.verifySessionCookie(sessionCookie, true);
  } catch {
    throw new RoleAuthError(401, "Invalid, revoked or expired session.");
  }

  const user = await auth.getUser(decoded.uid);
  if (user.disabled) throw new RoleAuthError(403, "Account access revoked.");

  const roles = new Set<PrivilegedRole>();
  if (user.customClaims?.admin === true) roles.add("admin");
  if (user.customClaims?.reviewer === true) roles.add("reviewer");

  for (const role of requiredRoles) {
    if (!roles.has(role)) {
      throw new RoleAuthError(403, `${role === "admin" ? "Administrator" : "Reviewer"} access required.`);
    }
  }

  return { uid: user.uid, email: user.email ?? null, roles };
}

export async function revokeAllUserSessions(uid: string): Promise<void> {
  await getAdminAuth().revokeRefreshTokens(uid);
}
