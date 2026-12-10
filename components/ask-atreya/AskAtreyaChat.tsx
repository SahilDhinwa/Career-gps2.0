"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowDownLeft, ArrowUpRight, CornerDownLeft, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ASK_ATREYA_QUESTION_LIMIT, type GuideCitation, type GuideLanguage, type GuideMode, type GuideReply } from "@/lib/ask-atreya/contract";

const starterQuestions = {
  explorer: {
    en: ["What are the three doshas?", "What is Dinacharya?", "Who was Punarvasu Atreya?"],
    hi: ["त्रिदोष क्या है?", "दिनचर्या क्या है?", "पुनर्वसु आत्रेय कौन थे?"],
  },
  student: {
    en: ["Explain Rasapanchaka for a five-mark answer", "What are the components of Nidana Panchaka?", "Explain the six tastes"],
    hi: ["रसपंचक का पाँच अंकों का उत्तर दीजिए", "निदान पंचक के अंग क्या हैं?", "षड्रस समझाइए"],
  },
};

const selectorClass = "min-h-11 rounded-lg border border-surfaceBorder bg-background px-3 text-sm font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

type Turn = {
  id: number;
  question: string;
  reply: GuideReply;
  language: GuideLanguage;
};

export function AskAtreyaChat({ chapter }: { chapter?: string }) {
  const [mode, setMode] = useState<GuideMode>(chapter ? "student" : "explorer");
  const [language, setLanguage] = useState<GuideLanguage>("en");
  const [question, setQuestion] = useState(chapter ? `Explain ${chapter} for a five-mark answer` : "");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef<HTMLDivElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [turns, pending]);

  async function ask(text: string) {
    const cleaned = text.trim();
    if (cleaned.length < 2 || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    setQuestion(cleaned);
    const lastReply = turns.at(-1)?.reply;

    try {
      const response = await fetch("/api/ask-atreya", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          question: cleaned,
          mode,
          language,
          previousTopic: lastReply?.kind === "answer" && lastReply.sections.length === 1 ? lastReply.sections[0].topic : undefined,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Something went wrong.");
      if (controller.signal.aborted) return;
      setTurns((items) => [...items, { id: items.length + 1, question: cleaned, reply: result as GuideReply, language }]);
      setQuestion("");
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      if (!controller.signal.aborted) setPending(false);
      if (request.current === controller) request.current = null;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  function clearChat() {
    request.current?.abort();
    request.current = null;
    setTurns([]);
    setQuestion("");
    setError("");
    setPending(false);
    composer.current?.focus();
  }

  return (
    <section aria-label="Ask Atreya chat" className="overflow-hidden rounded-3xl border border-surfaceBorder bg-surface shadow-[0_18px_55px_-35px_rgba(20,43,30,0.6)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-surfaceBorder bg-background/70 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="pointer-events-none relative size-[4.5rem] shrink-0 drop-shadow-[0_5px_4px_rgba(20,43,30,0.3)] sm:size-[5.5rem]">
            <Image src="/ask_atreya-transparent.png" alt="" fill sizes="(min-width: 640px) 88px, 72px" loading="eager"
              className="object-cover object-top [mask-image:linear-gradient(to_bottom,black_76%,transparent)]" />
          </span>
          <div>
            <p className="font-heading text-lg font-bold">Punarvasu Atreya</p>
            <p className="text-xs text-foreground/75">Ayurveda study guide</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Answer mode" className={selectorClass} value={mode} disabled={pending} onChange={(event) => setMode(event.target.value as GuideMode)}>
            <option value="explorer">Explorer</option>
            <option value="student">BAMS student</option>
          </select>
          <select aria-label="Answer language" className={selectorClass} value={language} disabled={pending} onChange={(event) => setLanguage(event.target.value as GuideLanguage)}>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
          </select>
          {turns.length > 0 && (
            <button type="button" aria-label="Clear chat" onClick={clearChat}
              className="inline-flex size-11 items-center justify-center gap-2 rounded-lg text-xs font-semibold text-primaryText hover:underline sm:w-auto sm:px-2">
              <RotateCcw className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Clear chat</span>
            </button>
          )}
        </div>
      </div>

      <div ref={conversation} role="log" aria-label="Conversation" className="max-h-[min(60vh,38rem)] overflow-y-auto p-4 sm:p-6">
        {!turns.length && !pending && (
          <div className="py-2 sm:py-4">
            <h2 className="font-heading text-2xl font-bold">What would you like to study?</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {starterQuestions[mode][language].map((prompt) => (
                <button key={prompt} type="button" lang={language} onClick={() => void ask(prompt)}
                  className="flex min-h-12 items-start justify-between gap-2 rounded-xl border border-surfaceBorder bg-background px-3 py-3 text-left text-sm font-semibold hover:border-primaryText">
                  {prompt}<ArrowDownLeft className="mt-0.5 size-4 shrink-0 text-primaryText" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
        {turns.map((turn) => (
          <div key={turn.id} className="mb-5 grid gap-3 last:mb-0">
            <p className="min-w-0 max-w-[95%] justify-self-end break-words rounded-2xl rounded-br-sm bg-primary/10 px-4 py-3 text-sm sm:max-w-[80%]">{turn.question}</p>
            <article lang={turn.language} className="min-w-0 max-w-[75ch] space-y-3 rounded-2xl rounded-bl-sm border border-surfaceBorder bg-background px-4 py-4 sm:px-5">
              {turn.reply.kind === "answer" ? (
                <>
                  <p className="text-xs font-semibold text-foreground/75">{turn.reply.origin === "ai-summary" ? "AI summary from study sources" : "From the study library"}</p>
                  {turn.reply.sections.map((section) => (
                    <section key={section.topic} className="space-y-2">
                      <h3 className="font-heading text-xl font-bold">{section.title}</h3>
                      <p className="text-sm leading-relaxed">{section.summary}</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
                        {section.points.map((point) => <li key={point}>{point}</li>)}
                      </ul>
                      <Sources sources={section.sources} />
                    </section>
                  ))}
                </>
              ) : (
                <>
                  <p className="text-sm leading-relaxed">{turn.reply.message}</p>
                  <Sources sources={turn.reply.resources} />
                </>
              )}
            </article>
          </div>
        ))}
        {pending && <p role="status" className="py-2 text-sm text-foreground/75">Checking the study library…</p>}
      </div>

      <form onSubmit={submit} className="border-t border-surfaceBorder p-4 sm:p-6">
        {error && <p className="mb-3 text-sm text-red-700 dark:text-red-300" role="alert">{error}</p>}
        <label htmlFor="ask-atreya-question" className="block text-sm font-bold">Your question</label>
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <textarea id="ask-atreya-question" ref={composer} rows={2} maxLength={ASK_ATREYA_QUESTION_LIMIT} value={question}
            onChange={(event) => setQuestion(event.target.value)} disabled={pending} aria-describedby="ask-atreya-privacy"
            placeholder="Ask about Ayurveda or a BAMS topic"
            className="min-h-14 min-w-[min(100%,13rem)] flex-1 resize-y rounded-xl border border-surfaceBorder bg-background px-3 py-2 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
          <button type="submit" disabled={pending || question.trim().length < 2}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-60">
            Ask Atreya <CornerDownLeft className="size-4" aria-hidden="true" />
          </button>
        </div>
        <p id="ask-atreya-privacy" className="mt-2 text-xs text-foreground/75">For study questions. Keep patient and contact details out of chat.</p>
      </form>
    </section>
  );
}

function Sources({ sources }: { sources: readonly GuideCitation[] }) {
  if (!sources.length) return null;
  return (
    <div className="pt-1">
      <p className="text-xs font-bold">Sources</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {sources.map(({ title, href }) => (
          <li key={href} className="max-w-full">
            <Link href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel={href.startsWith("https:") ? "noreferrer" : undefined}
              className="inline-flex min-h-9 max-w-full items-center gap-1 break-words text-xs font-semibold text-primaryText underline underline-offset-4">
              {title}<ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
