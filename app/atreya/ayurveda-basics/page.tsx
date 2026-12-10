import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LessonActions from "./LessonActions";
import { AYURVEDA_BASICS_PATH } from "../../../lib/analytics/ayurveda-basics";
import { AYURVEDA_HISTORY_PATH } from "../../../lib/content/ayurveda-history";
import { STARTER_REFERENCES } from "../../../lib/content/ayurveda-starter";
import styles from "../global-hub.module.css";

const title = "Ayurveda Basics: The Three Doshas";
const description = "A free English lesson on Vata, Pitta and Kapha and how to read traditional Ayurveda terminology.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: AYURVEDA_BASICS_PATH },
  openGraph: { type: "website", siteName: "ATREYA Med", title, description, url: AYURVEDA_BASICS_PATH },
  twitter: { card: "summary", title, description },
};

const doshas = [
  { name: "Vata", meaning: "Movement", description: "Think of taking a breath or walking across a room. Classical Ayurveda describes bodily motion using Vata." },
  { name: "Pitta", meaning: "Transformation", description: "Think of what happens to food after a meal. Digestion is an example of transformation in the classical framework." },
  { name: "Kapha", meaning: "Stability and cohesion", description: "Think of the body’s structure giving it support as you stand. In classical Ayurveda, Kapha is associated with support and cohesion." },
];

export default function AyurvedaBasicsPage() {
  return (
    <article className={`site-container-wide ${styles.lesson}`}>
      <Link href="/atreya" className={styles.utilityLink}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> ATREYA Global Portal
      </Link>

      <header className={styles.intro + " mt-3 grid gap-4 lg:grid-cols-2 lg:items-center lg:gap-8"}>
        <div>
          <span className={styles.label + " mb-3 inline-block"}>Free beginner lesson</span>
          <h1 className={styles.introTitle}>{title}</h1>
        </div>
        <p>
          Think of three everyday things your body does. It moves, digests food, and holds itself steady. Ayurveda is a traditional system of medicine from India that uses three concepts called <em>doshas</em> to describe patterns such as these. Together, the three are called <em>tridosha</em>.
        </p>
      </header>

      <section aria-labelledby="dosha-heading" className="mt-8">
        <h2 id="dosha-heading" className="text-2xl sm:text-3xl">What do the terms mean?</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {doshas.map(({ name, meaning, description }) => (
            <div key={name} className="rounded-xl border border-surfaceBorder bg-surface p-4 sm:p-5">
              <dt className="font-heading text-xl font-bold">{name}</dt>
              <dd className={styles.label + " mt-1"}>{meaning}</dd>
              <dd className="mt-2 text-sm leading-relaxed text-[var(--hub-muted)]">{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="evidence-heading" className={styles.reading + " mt-8"}>
        <h2 id="evidence-heading" className="text-2xl sm:text-3xl">How to read a traditional claim</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-foreground/80">
          A passage linking Pitta with digestion describes the traditional framework. A claim that a particular treatment improves a digestive condition needs separate clinical evidence for that specific treatment and condition. Keep this distinction in mind when comparing an Ayurvedic text with a modern research paper.
        </p>
        <p className="mt-3 text-sm text-foreground/80">This lesson introduces vocabulary for study. For personal medical decisions, speak with a qualified health professional.</p>
        <ul className="mt-4 space-y-2 text-sm">
          <li><a className="font-semibold text-primaryText underline underline-offset-4" href="https://www.who.int/publications/b/55789">WHO international standard terminology on Ayurveda</a></li>
          <li><a className="font-semibold text-primaryText underline underline-offset-4" href={STARTER_REFERENCES.overview.href}>{STARTER_REFERENCES.overview.label} · evidence and safety</a></li>
        </ul>
      </section>

      <Suspense>
        <LessonActions />
      </Suspense>

      <Link href={AYURVEDA_HISTORY_PATH} className={styles.utilityLink + " mt-5 underline underline-offset-4"}>
        Read the history of Ayurveda
      </Link>
    </article>
  );
}
