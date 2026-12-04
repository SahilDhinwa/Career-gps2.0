
import "server-only";

import {
  AdminAuthError,
} from "./admin";

import { requireLivePrincipal, RoleAuthError } from "./roles";

export async function requireCMSReviewer() {
  try {
    const principal = await requireLivePrincipal(["admin", "reviewer"]);
    return { uid: principal.uid, email: principal.email, admin: true as const };
  } catch (error) {
    if (error instanceof RoleAuthError) {
      throw new AdminAuthError(error.status, error.message);
    }
    throw error;
  }
}
