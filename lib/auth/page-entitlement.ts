import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerEntitlement } from "./entitlements";
import { getAdminAuth } from "../firebase-admin";

export async function requireServerPageEntitlement(returnTo: string): Promise<void> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("atreya_session")?.value;
  if (!sessionCookie) {
    redirect(`/account/login?redirect=${encodeURIComponent(returnTo)}`);
  }

  let decoded;
  try {
    decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    redirect(`/account/login?redirect=${encodeURIComponent(returnTo)}&reason=session`);
  }

  const entitlement = await getServerEntitlement(decoded.uid, {
    isAdmin: decoded.admin === true,
  });
  if (!entitlement.active) {
    redirect(
      `/pricing?redirect=${encodeURIComponent(returnTo)}&reason=${encodeURIComponent(
        entitlement.status
      )}`
    );
  }
}
