import { NextRequest, NextResponse } from "next/server";
import { BodyLimitError, readBoundedJson } from "@/lib/http/bounded-body";
import { consumeRateLimit, trustedClientSignal } from "@/lib/http/rate-limit";
import { answerFromLibrary, readGuideQuestion } from "@/lib/ask-atreya/guide";
import { summariseStudyAnswer } from "@/lib/ask-atreya/openai";

export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && origin !== request.nextUrl.origin && (!host || origin !== `${request.nextUrl.protocol}//${host}`)) {
    return NextResponse.json({ error: "Please ask from ATREYA Med." }, { status: 403, headers });
  }

  let body: unknown;
  try {
    body = await readBoundedJson(request, 4096);
  } catch (error) {
    return NextResponse.json({ error: "Please send a shorter question." }, { status: error instanceof BodyLimitError ? 413 : 400, headers });
  }

  const input = readGuideQuestion(body);
  if (!input) {
    return NextResponse.json({ error: "Enter an Ayurveda question between 2 and 400 characters." }, { status: 400, headers });
  }

  const answer = answerFromLibrary(input);
  const apiKey = process.env.ASK_ATREYA_OPENAI_API_KEY?.trim();
  const model = process.env.ASK_ATREYA_OPENAI_MODEL?.trim();
  if (answer.kind !== "answer" || !apiKey || !model) {
    return NextResponse.json(answer, { headers });
  }

  try {
    const visitor = await consumeRateLimit({ namespace: "ask-atreya-visitor", identifier: trustedClientSignal(request), limit: 12, windowSeconds: 3600 });
    if (visitor.allowed) {
      const project = await consumeRateLimit({ namespace: "ask-atreya-daily", identifier: "all", limit: 100, windowSeconds: 86400 });
      if (project.allowed) {
        const summary = await summariseStudyAnswer(answer, input.mode, input.language, { apiKey, model }, request.signal);
        return NextResponse.json(summary, { headers });
      }
    }
  } catch {
    // The study library stays available if model usage cannot be metered.
  }
  return NextResponse.json(answer, { headers });
}
