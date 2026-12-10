
import "server-only";

import { isVideoPlacement, parseCMSVideo, type VideoPlacement } from "./video";

export type CMSKind = "video" | "document";

export type CMSDocumentType =
  | "past_paper"
  | "notes"
  | "template";

export type CMSStatus =
  | "draft"
  | "review"
  | "published";

export type CMSContent =
  | {
      title: string;
      url: string;
      prof: VideoPlacement;
    }
  | {
      title: string;
      url: string;
      type: CMSDocumentType;
    };

export type CMSValidationResult =
  | {
      success: true;
      content: CMSContent;
    }
  | {
      success: false;
      error: string;
    };

export const CMS_COLLECTIONS: Record<
  CMSKind,
  string
> = {
  video: "bams_reels",
  document: "bams_assets",
};

export const CMS_SUBMISSIONS_COLLECTION =
  "cms_submissions";

export const CMS_AUDIT_COLLECTION =
  "admin_audit_logs";

export const CMS_DOCUMENT_TYPES: readonly CMSDocumentType[] = [
  "past_paper",
  "notes",
  "template",
];

export const CMS_STATUSES: readonly CMSStatus[] = [
  "draft",
  "review",
  "published",
];

// ------------------------------------------
// TYPE GUARDS
// ------------------------------------------

export function isCMSKind(
  value: unknown
): value is CMSKind {
  return (
    value === "video" ||
    value === "document"
  );
}

export function isCMSDocumentType(
  value: unknown
): value is CMSDocumentType {
  return CMS_DOCUMENT_TYPES.some(
    (type) => type === value
  );
}

export function isCMSStatus(
  value: unknown
): value is CMSStatus {
  return CMS_STATUSES.some(
    (status) => status === value
  );
}

export function isCMSDocumentId(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9_-]{1,128}$/.test(value)
  );
}

// ------------------------------------------
// URL VALIDATION
// ------------------------------------------

function validGoogleId(
  value: string
): boolean {
  return /^[A-Za-z0-9_-]+$/.test(value);
}

function validDocumentURL(
  url: URL
): boolean {
  const host = url.hostname.toLowerCase();
  const path = url.pathname;

  if (host === "drive.google.com") {
    const match = path.match(
      /^\/file\/d\/([A-Za-z0-9_-]+)(?:\/(?:view|preview))?\/?$/
    );

    return (
      match !== null &&
      validGoogleId(match[1])
    );
  }

  if (host === "docs.google.com") {
    const match = path.match(
      /^\/(?:document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)(?:\/.*)?$/
    );

    return (
      match !== null &&
      validGoogleId(match[1])
    );
  }

  if (
    host ===
    "firebasestorage.googleapis.com"
  ) {
    return /^\/v0\/b\/[^/]+\/o\/[^/]+/.test(
      path
    );
  }

  if (
    host === "storage.googleapis.com"
  ) {
    return (
      path.length > 2 &&
      path !== "/"
    );
  }

  return false;
}

function isValidCMSDocumentURL(value: string): boolean {
  if (
    value.length === 0 ||
    value.length > 2048 ||
    value !== value.trim()
  ) {
    return false;
  }

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      url.username !== "" ||
      url.password !== "" ||
      url.port !== "" ||
      url.hash !== ""
    ) {
      return false;
    }

    // Reject ambiguous authority and path syntax.
    if (
      value.includes("\\") ||
      url.hostname.endsWith(".")
    ) {
      return false;
    }

    return validDocumentURL(url);
  } catch {
    return false;
  }
}

// ------------------------------------------
// FIELD ALLOWLIST
// ------------------------------------------

export function hasOnlyCMSFields(
  data: Record<string, unknown>,
  allowed: readonly string[]
): boolean {
  return Object.keys(data).every(
    (key) => allowed.includes(key)
  );
}

export function allowedCMSFields(
  kind: CMSKind,
  operation: "create" | "update"
): readonly string[] {
  const base =
    kind === "video"
      ? ["kind", "title", "url", "prof"]
      : ["kind", "title", "url", "type"];

  return operation === "update"
    ? ["id", ...base]
    : base;
}

// ------------------------------------------
// CONTENT VALIDATION
// ------------------------------------------

export function validateCMSContent(
  data: Record<string, unknown>,
  kind: CMSKind
): CMSValidationResult {
  const title =
    typeof data.title === "string"
      ? data.title.trim()
      : "";

  const url =
    typeof data.url === "string"
      ? data.url.trim()
      : "";

  if (
    title.length < 3 ||
    title.length > 160
  ) {
    return {
      success: false,
      error:
        "Title must contain 3 to 160 characters.",
    };
  }

  if (kind === "video") {
    const video = parseCMSVideo(url);
    if (!video) {
      return {
        success: false,
        error: "Enter a public Instagram Reel or YouTube video link.",
      };
    }

    if (!isVideoPlacement(data.prof)) {
      return {
        success: false,
        error:
          "Select a valid video destination.",
      };
    }

    return {
      success: true,
      content: {
        title,
        url: video.watchUrl,
        prof: data.prof,
      },
    };
  }

  if (!isValidCMSDocumentURL(url)) {
    return {
      success: false,
      error: "Invalid or unsupported resource URL.",
    };
  }

  if (!isCMSDocumentType(data.type)) {
    return {
      success: false,
      error:
        "Invalid study resource category.",
    };
  }

  return {
    success: true,
    content: {
      title,
      url,
      type: data.type,
    },
  };
}

// ------------------------------------------
// STATUS TRANSITIONS
// ------------------------------------------

// Workflow rules only.
// Authorization must be enforced by API routes.

export function canTransitionCMSStatus(
  from: CMSStatus,
  to: CMSStatus
): boolean {
  const transitions: Record<
    CMSStatus,
    readonly CMSStatus[]
  > = {
    draft: ["review"],
    review: ["draft", "published"],
    published: ["draft"],
  };

  return transitions[from].includes(to);
}
