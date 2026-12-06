"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSessionSummary } from "../../../context/SessionContext";
import { trackAyurvedaBasics } from "../../../lib/analytics/client";
import { AYURVEDA_BASICS_PATH } from "../../../lib/analytics/ayurveda-basics";

const answers = ["Vata", "Pitta", "Kapha"];

export default function LessonActions() {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"correct" | "retry" | null>(null);
  const { session, isLoading } = useSessionSummary();
  const started = useRef(false);
  const completed = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    trackAyurvedaBasics("starts");
  }, []);

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer || completed.current) return;

    const correct = answer === "Pitta";
    setResult(correct ? "correct" : "retry");
    if (correct) {
      completed.current = true;
      trackAyurvedaBasics("completions");
    }
  }

  return (
    <>
      <section aria-labelledby="check-heading" className="mt-8 rounded-xl border border-surfaceBorder bg-surface p-5 sm:p-6">
        <h2 id="check-heading" className="font-heading text-2xl font-bold">Check your understanding</h2>
        <form className="mt-4" onSubmit={checkAnswer}>
          <fieldset disabled={result === "correct"}>
            <legend className="font-semibold">Which dosha is associated with transformation?</legend>
            <div className="mt-2 flex flex-wrap gap-x-5">
              {answers.map((option) => (
                <label key={option} className="inline-flex min-h-11 items-center gap-2">
                  <input
                    type="radio"
                    name="dosha"
                    value={option}
                    checked={answer === option}
                    onChange={() => { setAnswer(option); setResult(null); }}
                    className="h-4 w-4 accent-primary"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" disabled={!answer || result === "correct"} className="mt-2 min-h-11 rounded-lg border border-surfaceBorder bg-background px-4 py-2 text-sm font-bold hover:border-primary disabled:opacity-60">
            Check answer
          </button>
          <p role="status" className="mt-2 min-h-6 text-sm font-medium text-foreground/80">
            {result === "correct" && "Correct. Pitta is associated with transformation in the classical framework."}
            {result === "retry" && "Try again. Think of the dosha associated with digestion in this lesson."}
          </p>
        </form>
      </section>

      <section aria-labelledby="account-heading" className="mt-8 border-t border-surfaceBorder pt-6">
        <h2 id="account-heading" className="font-heading text-xl font-bold">Continue with ATREYA Med</h2>
        {!isLoading && (session.authenticated ? (
          <Link href="/profile" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primaryText underline underline-offset-4">Go to your profile</Link>
        ) : (
          <Link href={{ pathname: "/account/signup", query: { audience: "explorer", redirect: AYURVEDA_BASICS_PATH } }} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primaryText underline underline-offset-4">
            Create an Ayurveda explorer account
          </Link>
        ))}
      </section>
    </>
  );
}
