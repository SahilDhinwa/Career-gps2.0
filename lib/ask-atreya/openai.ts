import "server-only";

import type { GuideLanguage, GuideMode, GuideReply } from "./contract";

type LibraryAnswer = Extract<GuideReply, { kind: "answer" }>;
type ResponseOutput = {
  status?: string;
  output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }>;
};

export async function summariseStudyAnswer(
  answer: LibraryAnswer,
  mode: GuideMode,
  language: GuideLanguage,
  configuration: { apiKey: string; model: string },
  signal: AbortSignal,
): Promise<LibraryAnswer> {
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      headers: { Authorization: `Bearer ${configuration.apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]),
      body: JSON.stringify({
        model: configuration.model,
        store: false,
        max_output_tokens: 550,
        instructions: "You edit educational summaries for ATREYA Med. Only paraphrase the supplied study excerpts. Keep every qualification. Do not add facts, citations, links, Sanskrit quotations, diagnosis, treatments, remedies, doses or personal advice. Return one short plain-text summary per excerpt in the same order. Use the requested language. Leave the exam cues to the site.",
        input: JSON.stringify({
          mode,
          language,
          excerpts: answer.sections.map(({ title, summary }) => ({ title, summary })),
        }),
        text: {
          format: {
            type: "json_schema",
            name: "study_summaries",
            strict: true,
            schema: {
              type: "object",
              properties: { summaries: { type: "array", items: { type: "string" } } },
              required: ["summaries"],
              additionalProperties: false,
            },
          },
        },
      }),
    });
    if (!response.ok) return answer;
    const result: ResponseOutput = await response.json();
    if (result.status !== "completed") return answer;
    const output = result.output?.find((item) => item.type === "message")?.content?.find((item) => item.type === "output_text")?.text;
    if (!output) return answer;
    const { summaries } = JSON.parse(output) as { summaries?: unknown };
    if (!Array.isArray(summaries) || summaries.length !== answer.sections.length ||
      !summaries.every((value) => typeof value === "string" && value.trim().length >= 15 && value.length <= 440 && !/https?:\/\/|www\./i.test(value))) {
      return answer;
    }
    return {
      ...answer,
      origin: "ai-summary",
      sections: answer.sections.map((section, index) => ({ ...section, summary: summaries[index].trim() })),
    };
  } catch {
    return answer;
  }
}
