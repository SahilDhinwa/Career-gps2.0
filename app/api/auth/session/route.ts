
import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  getAdminAuth,
} from "../../../../lib/firebase-admin";
import { BodyLimitError, readBoundedJson } from "../../../../lib/http/bounded-body";
import { consumeRateLimit, trustedClientSignal } from "../../../../lib/http/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION_DURATION =
  5 * 24 * 60 * 60 * 1000;

const SESSION_COOKIE_NAME =
  "atreya_session";

const MAX_AUTH_AGE_SECONDS = 300;

function errorResponse(
  message: string,
  status: number
) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(
  request: NextRequest
) {
  const origin =
    request.headers.get("origin");

  if (
    !origin ||
    origin !== request.nextUrl.origin
  ) {
    return errorResponse(
      "Invalid request origin",
      403
    );
  }

  const rateLimit = await consumeRateLimit({
    namespace: "auth-session",
    identifier: trustedClientSignal(request),
    limit: 12,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait and try again." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let idToken: string;

  try {
    const body: unknown = await readBoundedJson(request, 12_000);

    if (
      !body ||
      typeof body !== "object" ||
      !("idToken" in body) ||
      typeof body.idToken !== "string" ||
      !body.idToken.trim() ||
      body.idToken.length > 10000
    ) {
      return errorResponse(
        "Invalid authentication token",
        400
      );
    }

    idToken = body.idToken;
  } catch (error) {
    if (error instanceof BodyLimitError) {
      return errorResponse("Authentication request is too large", 413);
    }
    return errorResponse(
      "Invalid request body",
      400
    );
  }

  try {
    const auth = getAdminAuth();

    const decoded =
      await auth.verifyIdToken(
        idToken,
        true
      );

    const nowSeconds =
      Math.floor(Date.now() / 1000);

    const authTime =
      decoded.auth_time;

    if (
      typeof authTime !== "number" ||
      !Number.isFinite(authTime) ||
      authTime > nowSeconds + 60 ||
      nowSeconds - authTime >
        MAX_AUTH_AGE_SECONDS
    ) {
      return errorResponse(
        "Recent authentication required",
        401
      );
    }

    const sessionCookie =
      await auth.createSessionCookie(
        idToken,
        {
          expiresIn: SESSION_DURATION,
        }
      );

    const response =
      NextResponse.json(
        { success: true },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );

    response.cookies.set(
      SESSION_COOKIE_NAME,
      sessionCookie,
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite: "lax",
        path: "/",
        maxAge:
          SESSION_DURATION / 1000,
      }
    );

    return response;
  } catch (error) {
    console.error(
      "Firebase session creation failed:",
      error
    );

    return errorResponse(
      "Authentication failed",
      401
    );
  }
}
