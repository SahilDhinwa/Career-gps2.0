
import "server-only";

import { requireLivePrincipal, RoleAuthError } from "./roles";

export interface VerifiedAdmin {
  uid: string;
  email: string | null;
  admin: true;
}

export class AdminAuthError extends Error {
  constructor(
    public readonly status: 401 | 403,
    message: string
  ) {
    super(message);
    this.name = "AdminAuthError";
  }
}

export async function requireAdmin(): Promise<VerifiedAdmin> {
  try {
    const principal = await requireLivePrincipal(["admin"]);
    return { uid: principal.uid, email: principal.email, admin: true };
  } catch (error) {
    if (error instanceof RoleAuthError) {
      throw new AdminAuthError(error.status, error.message);
    }
    throw error;
  }
}

export async function canPreviewAsAdmin(): Promise<boolean> {
  try {
    await requireAdmin();
    return true;
  } catch (error) {
    if (error instanceof AdminAuthError) return false;
    throw error;
  }
}
