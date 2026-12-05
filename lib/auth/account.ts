
import type { User } from "firebase/auth";
import type { AccountAudience } from "./audience";
import type { ClinicalCredentialInput } from "../clinical/credentials";


export function getSafeRedirect(
  requested: string | null
): string {
  if (!requested) {
    return "/profile";
  }

  const value = requested.trim();

  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(value)
  ) {
    return "/profile";
  }

  try {
    const decoded = decodeURIComponent(value);

    if (
      !decoded.startsWith("/") ||
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      /[\u0000-\u001F\u007F]/.test(decoded)
    ) {
      return "/profile";
    }

    const parsed = new URL(
      value,
      "https://atreya.example"
    );

    if (
      parsed.origin !== "https://atreya.example"
    ) {
      return "/profile";
    }

    return value;
  } catch {
    return "/profile";
  }
}

export async function ensureScholarProfile(
  user: User,
  preferredName?: string,
  audience?: AccountAudience,
  credential?: ClinicalCredentialInput
): Promise<void> {
  const response = await fetch("/api/profile", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      displayName: preferredName?.trim() || user.displayName || "ATREYA Scholar",
      audience,
      credential,
    }),
  });
  if (!response.ok) throw new Error("Profile initialization failed.");
}
