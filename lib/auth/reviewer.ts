
import "server-only";

import { requireLivePrincipal, RoleAuthError } from "./roles";

export type VerifiedReviewer = {
  uid: string;
  email: string | null;
};

export async function requireReviewer(): Promise<VerifiedReviewer> {
  try {
    const principal = await requireLivePrincipal(["reviewer"]);
    return { uid: principal.uid, email: principal.email };
  } catch (error) {
    if (error instanceof RoleAuthError) {
      throw new Error(error.status === 401 ? "UNAUTHORIZED" : "FORBIDDEN");
    }
    throw error;
  }
}
