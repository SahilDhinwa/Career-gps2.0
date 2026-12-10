"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSessionSummary } from "../../../context/SessionContext";
import { ayurvedaBasicsMetricsEnabled, recordDinacharyaInterest, trackAyurvedaBasics } from "../../../lib/analytics/client";
import { AYURVEDA_BASICS_PATH, LESSON_CAMPAIGN_PARAM, parseLessonCampaign } from "../../../lib/analytics/ayurveda-basics";
import styles from "../global-hub.module.css";

const answers = ["Vata", "Pitta", "Kapha"];

export default function LessonActions() {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"correct" | "retry" | null>(null);
  const [interest, setInterest] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const { session, isLoading } = useSessionSummary();
  const params = useSearchParams();
  const campaign = parseLessonCampaign(params.get(LESSON_CAMPAIGN_PARAM));
  const started = useRef(false);
  const completed = useRef(false);
  const submittingInterest = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    trackAyurvedaBasics("starts", campaign);
  }, [campaign]);

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer || completed.current) return;

    const correct = answer === "Pitta";
    setResult(correct ? "correct" : "retry");
    if (correct) {
      completed.current = true;
      trackAyurvedaBasics("completions", campaign);
    }
  }

  async function submitInterest() {
    if (submittingInterest.current || interest === "saved") return;
    submittingInterest.current = true;
    setInterest("saving");
    const saved = await recordDinacharyaInterest(campaign);
    submittingInterest.current = false;
    setInterest(saved ? "saved" : "error");
  }

  return (
    <>
      <section aria-labelledby="check-heading" className={styles.panel + " mt-8"}>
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
          <button type="submit" disabled={!answer || result === "correct"} className={styles.action + " mt-2 disabled:opacity-60"}>
            Check answer
          </button>
          <p role="status" className="mt-2 min-h-6 text-sm font-medium text-foreground/80">
            {result === "correct" && "Correct. Pitta is associated with transformation in the classical framework."}
            {result === "retry" && "Try again. Think of the dosha associated with digestion in this lesson."}
          </p>
        </form>
      </section>

      {result === "correct" && (
        <section aria-labelledby="try-routine-heading" className={styles.panel + " mt-6"}>
          <h2 id="try-routine-heading" className="text-xl">Try a daily routine</h2>
          <p className="mt-2 text-[var(--hub-muted)]">Explore an example from morning, midday, or evening and adapt it in the free planner.</p>
          <Link href="/atreya#daily-protocol" className={styles.action + " mt-4"}>Explore a sample day</Link>
        </section>
      )}

      {result === "correct" && ayurvedaBasicsMetricsEnabled && (
        <section aria-labelledby="course-heading" data-hub-tone="routine" className={styles.feature + " mt-6"}>
          <h2 id="course-heading" className="font-heading text-xl font-bold">Interested in a beginner Dinacharya course?</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/80">
            We’re exploring a guided course on using the daily routine planner. Your click adds to an anonymous interest count.
          </p>
          <button
            type="button"
            onClick={submitInterest}
            disabled={interest === "saving" || interest === "saved"}
            className={styles.action + " mt-4 disabled:opacity-70"}
          >
            {interest === "saving" ? "Recording interest…" : interest === "saved" ? "Interest recorded" : "I’m interested in a Dinacharya course"}
          </button>
          {interest === "saved" && <p role="status" className="mt-2 text-sm text-foreground/80">Thanks for helping us plan the course.</p>}
          {interest === "error" && <p role="alert" className="mt-2 text-sm text-foreground/80">We couldn’t record your interest. You can try again.</p>}
        </section>
      )}

      <section aria-labelledby="account-heading" className="mt-8 border-t border-surfaceBorder pt-6">
        <h2 id="account-heading" className="font-heading text-xl font-bold">Continue with ATREYA Med</h2>
        {!isLoading && (session.authenticated ? (
          <Link href="/profile" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primaryText underline underline-offset-4">Go to your profile</Link>
        ) : (
          <Link href={{ pathname: "/account/signup", query: { audience: "explorer", redirect: AYURVEDA_BASICS_PATH, ...(campaign && { [LESSON_CAMPAIGN_PARAM]: campaign }) } }} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primaryText underline underline-offset-4">
            Create an Ayurveda explorer account
          </Link>
        ))}
      </section>
    </>
  );
}
