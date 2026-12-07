"use client";

import { type ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, RefreshCcw, XCircle } from "lucide-react";
import { useLearnerProgress } from "../../lib/progress/client";
import { trackProductEvent } from "../../lib/analytics/client";

export type QuizQuestion = {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation?: ReactNode;
  reference?: string;
  referenceUrl?: string;
  ncismRef?: string;
};

export default function QuizPlayer({
  id,
  title,
  questions,
  backHref = "/mcq-practice",
  showAnswerDetails = false,
}: {
  id: string;
  title: string;
  questions: readonly QuizQuestion[];
  backHref?: string;
  showAnswerDetails?: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const { saveProgress } = useLearnerProgress();
  const question = questions[current];
  useEffect(() => {
    trackProductEvent({ name: "quiz_start", contentId: id });
  }, [id]);

  const choose = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    if (index === question.correctAnswerIndex) setScore((value) => value + 1);
  };
  const next = () => {
    if (current + 1 < questions.length) { setCurrent((value) => value + 1); setSelected(null); return; }
    const finalScore = score;
    setFinished(true);
    trackProductEvent({ name: "quiz_complete", contentId: id, value: Math.round((finalScore / questions.length) * 100) });
    void saveProgress(`quiz:${id}`, "quiz", true, Math.round((finalScore / questions.length) * 100));
  };
  const restart = () => { setCurrent(0); setScore(0); setSelected(null); setFinished(false); };

  return (
    <section className="relative min-h-screen overflow-hidden bg-background px-6 pb-24 pt-12 text-foreground">
      <div className="relative z-10 mx-auto max-w-3xl">
        <Link href={backHref} className="mb-8 inline-flex items-center gap-2 rounded-lg border border-surfaceBorder px-4 py-2 text-sm font-bold">
          <ArrowLeft className="h-4 w-4" /> Back to Test Directory
        </Link>
        {finished ? (
          <div className="rounded-xl border border-surfaceBorder bg-surface p-10 text-center shadow-xl">
            <BookOpen className="mx-auto mb-6 h-16 w-16 text-warningText" />
            <h1 className="text-3xl font-bold">Test Complete</h1>
            <p className="my-6 text-xl">You scored <strong className="text-warningText">{score}</strong> out of {questions.length}.</p>
            <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-white">
              <RefreshCcw className="h-5 w-5" /> Retake Test
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-surfaceBorder bg-surface p-6 shadow-xl md:p-10">
            <div className="mb-8 flex justify-between gap-4 border-b border-surfaceBorder pb-4 text-sm font-bold">
              <span className="text-warningText">{title}</span>
              <span>Question {current + 1} / {questions.length}</span>
            </div>
            <h1 lang="hi" className="mb-8 text-xl font-bold leading-relaxed md:text-2xl">{question.questionText}</h1>
            <div className="space-y-4">
              {question.options.map((option, index) => {
                const correct = selected !== null && index === question.correctAnswerIndex;
                const wrong = selected === index && !correct;
                return (
                  <button key={option} type="button" onClick={() => choose(index)} disabled={selected !== null}
                    className={`flex w-full items-center justify-between rounded-lg border-2 p-4 text-left font-medium ${correct ? "border-emerald-700 bg-emerald-900/10 text-successText" : wrong ? "border-red-700 bg-red-900/10 text-red-600 dark:text-red-300" : "border-surfaceBorder"}`}>
                    <span lang="hi">{option}</span>{correct ? <CheckCircle2 /> : wrong ? <XCircle /> : null}
                  </button>
                );
              })}
            </div>
            {showAnswerDetails && selected !== null && (question.explanation || question.reference || question.ncismRef) && (
              <div role="status" className="mt-6 space-y-3 rounded-lg border border-surfaceBorder bg-background p-4 text-sm leading-relaxed sm:text-base">
                {question.explanation && (
                  <div>
                    <h2 className="font-bold">Answer explanation</h2>
                    <div className="mt-1">{question.explanation}</div>
                  </div>
                )}
                {question.reference && (
                  <p>
                    <strong className="mr-2">Reference</strong>
                    {question.referenceUrl ? (
                      <a className="break-words text-primaryText underline underline-offset-4" href={question.referenceUrl} target="_blank" rel="noreferrer">
                        {question.reference}
                      </a>
                    ) : question.reference}
                  </p>
                )}
                {question.ncismRef && <p className="text-foreground/75">{question.ncismRef}</p>}
              </div>
            )}
            {selected !== null && (
              <div className="mt-8 flex justify-end">
                <button type="button" onClick={next} className="rounded-lg bg-primary px-6 py-3 font-bold text-white">
                  {current + 1 === questions.length ? "Finish Test" : "Next Question"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
