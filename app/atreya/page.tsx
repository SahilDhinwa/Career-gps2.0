import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Leaf, Move, Stethoscope } from "lucide-react";
import { AYURVEDA_BASICS_PATH } from "../../lib/analytics/ayurveda-basics";
import { AYURVEDA_HISTORY_PATH } from "../../lib/content/ayurveda-history";
import { isClinicallyApproved, type ClinicalModuleId } from "../../lib/clinical/review-status";
import { GLOBAL_HUB_DESCRIPTION, GLOBAL_HUB_PATH, GLOBAL_HUB_TITLE, STARTER_REFERENCES } from "../../lib/content/ayurveda-starter";
import SampleDay from "./_components/SampleDay";
import styles from "./global-hub.module.css";

const heroImage = "/ayurveda-everyday-life.webp";

export const metadata: Metadata = {
  title: GLOBAL_HUB_TITLE,
  description: GLOBAL_HUB_DESCRIPTION,
  alternates: { canonical: GLOBAL_HUB_PATH },
  openGraph: {
    type: "website",
    siteName: "ATREYA Med",
    title: GLOBAL_HUB_TITLE,
    description: GLOBAL_HUB_DESCRIPTION,
    url: GLOBAL_HUB_PATH,
    images: [heroImage],
  },
};

const FAMILIAR_TOPICS = [
  {
    title: "Yoga and movement",
    description: "You may know yoga from a class or a video. Yoga and Ayurveda both have Indian roots and their own histories. Familiar movements can help you picture what classical Ayurveda means when it talks about activity in daily life.",
    reference: STARTER_REFERENCES.yoga,
    icon: Move,
    tone: "constitution",
  },
  {
    title: "Turmeric in the kitchen",
    description: "Turmeric is a cooking spice that also appears in Ayurvedic preparations. A study of a concentrated curcumin supplement answers a different question from how the spice is used in a meal.",
    reference: STARTER_REFERENCES.turmeric,
    icon: Leaf,
    tone: "routine",
  },
  {
    title: "Massage and wellness",
    description: "You may have first seen the word Ayurveda on a spa menu. Massage is one practice people encounter. Ayurveda also includes a tradition of thinking about food, activity, and daily routines.",
    reference: STARTER_REFERENCES.wellness,
    icon: BookOpen,
    tone: "herbs",
  },
];

const GLOBAL_PILLARS = [
  {
    slug: "science-vault",
    tone: "science",
    title: "Clinical Science Vault",
    description: "Classical references and proposed mechanisms for traditional practices.",
    cta: "Open Science Vault",
    review: null,
  },
  {
    slug: "diagnostics",
    tone: "constitution",
    title: "Prakriti, Vikriti and Agni Lab",
    description: "Study material on classical concepts of constitution and digestion.",
    cta: "Open Prakriti Lab",
    review: "diagnostics",
  },
  {
    slug: "gut-brain-pharmacology",
    tone: "herbs",
    title: "The Gut-Brain Axis and Dravyaguna",
    description: "A closer look at classical herbal categories and related research questions.",
    cta: "Explore Pharmacology Vault",
    review: null,
  },
  {
    slug: "gateway-curriculum",
    tone: "course",
    title: "Foundations of Clinical Ayurveda",
    description: "A structured syllabus on classical concepts, with flowcharts and a lesson tracker.",
    cta: "Open Gateway Course",
    review: "gateway-curriculum",
  },
  {
    slug: "global-symposium",
    tone: "symposium",
    title: "Ashtanga Specialties and Symposiums",
    description: "Explore the eight classical branches of Ayurveda and the symposium plans.",
    cta: "Open Specialties and Symposiums",
    review: null,
  },
] as const satisfies readonly {
  slug: string;
  tone: string;
  title: string;
  description: string;
  cta: string;
  review: ClinicalModuleId | null;
}[];

const STRATEGIC_PHASES = [
  {
    step: "01",
    phase: "MONTHS 1–6",
    title: "Establish Scientific Authority",
    description: "Develop research monographs, translations, and interactive learning tools for the first three clinical pillars.",
  },
  {
    step: "02",
    phase: "MONTHS 6–12",
    title: "Gateway Clinical Education",
    description: "Develop a structured curriculum covering doshas, tissues, channels, and the classical stages of disease.",
  },
  {
    step: "03",
    phase: "YEAR 2 & BEYOND",
    title: "The Global Vaidya Movement",
    description: "Develop digital symposiums, case discussions, and research exchanges with BAMS doctors and international learners.",
  },
];

const SECTION_LINKS = [
  { href: "#daily-protocol", label: "Sample day" },
  { href: "#familiar-topics", label: "Familiar topics" },
  { href: "#clinical-pillars", label: "Go deeper" },
];

export default function AyurvedaGlobalPage() {
  const sectionLinks = SECTION_LINKS.map(({ href, label }) => (
    <a key={href} href={href} className={styles.utilityLink}>{label}</a>
  ));

  return (
    <div>
      <nav aria-label="Global Hub navigation" className={styles.navigation}>
        <div className="site-container-wide flex flex-wrap items-center justify-between gap-x-5 py-1">
          <Link href="/" className={styles.utilityLink}>
            <ArrowLeft size={16} aria-hidden="true" /> Home
          </Link>
          <div className="hidden flex-wrap gap-x-5 lg:flex">{sectionLinks}</div>
          <Link href="/bams-scholar" className={styles.utilityLink}>
            <Stethoscope size={16} aria-hidden="true" /> India BAMS Scholar Hub
          </Link>
        </div>
      </nav>

      <div className="site-container-wide">
        <section className={styles.hero} aria-labelledby="global-hub-title">
          <div>
            <h1 className={styles.heroTitle} id="global-hub-title">
              Ayurveda for <span>everyday life</span>
            </h1>
            <p className={styles.lead + " mt-4"}>
              Think of your first meal, a break in the middle of the day, or how you wind down. Start there and explore how Ayurveda, a traditional system of medicine from India, thinks about daily life.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href="#daily-protocol" className={styles.action}>
                Explore a sample day <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link href={AYURVEDA_BASICS_PATH} className={styles.action + " " + styles.secondaryAction}>
                Start free lesson
              </Link>
              <Link href={AYURVEDA_HISTORY_PATH} className={styles.utilityLink}>
                Read the history of Ayurveda
              </Link>
            </div>
          </div>

          <Image
            src={heroImage}
            width={1280}
            height={960}
            sizes="(min-width: 1344px) 565px, (min-width: 1024px) 43vw, 92vw"
            loading="eager"
            alt="Hands setting a breakfast bowl and mug on a sunlit kitchen table"
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
        </section>

        <nav aria-label="Global Hub sections" className="mb-6 flex flex-wrap gap-x-5 border-y border-surfaceBorder lg:hidden">
          {sectionLinks}
        </nav>

        <section id="daily-protocol" className={styles.hubSection + " " + styles.feature} data-hub-tone="routine" aria-labelledby="routine-title">
          <h2 id="routine-title" className={styles.hubHeading}>Explore a sample day</h2>
          <p className={styles.lead + " mt-3"}>
            <strong>Dinacharya</strong> means daily routine in Ayurveda. Choose a part of the day, then pick one everyday activity you can adapt to your own schedule.
          </p>
          <SampleDay />
          <details className={styles.disclosure + " mt-4"}>
            <summary>About these examples <ChevronDown size={16} aria-hidden="true" /></summary>
            <p className="mt-2 max-w-[65ch] text-sm text-[var(--hub-muted)]">
              These are modern examples for building a plan. Each starts from a cue you may already have in your day, such as finishing a meal.
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-5">
              {[STARTER_REFERENCES.dinacharya, STARTER_REFERENCES.habits].map(({ href, label }) => (
                <li key={href}><a className={styles.utilityLink + " underline underline-offset-4"} href={href}>{label}</a></li>
              ))}
            </ul>
          </details>
        </section>

        <section id="familiar-topics" className={styles.hubSection} aria-labelledby="familiar-title">
          <header className="mb-6">
            <h2 id="familiar-title" className={styles.hubHeading}>You might already know these</h2>
            <p className={styles.lead + " mt-2"}>Start with an example you recognize and see how it connects to the wider Ayurvedic tradition.</p>
          </header>
          <div className="grid gap-4 md:grid-cols-3">
            {FAMILIAR_TOPICS.map(({ title, description, reference, icon: Icon, tone }) => (
              <article key={title} data-hub-tone={tone} className={styles.panel + " flex flex-col items-start"}>
                <div className="mb-3 rounded-lg bg-[var(--hub-wash)] p-2.5 text-primaryText">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h3 className="text-2xl">{title}</h3>
                <p className="mb-3 mt-3 text-[var(--hub-muted)]">{description}</p>
                <a href={reference.href} className={styles.utilityLink + " mt-auto underline underline-offset-4"}>{reference.label}</a>
              </article>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-6">
            <Link href={AYURVEDA_BASICS_PATH} className={styles.utilityLink + " underline underline-offset-4"}>
              Learn about the three doshas <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/blog/dinacharya-for-beginners" className={styles.utilityLink + " underline underline-offset-4"}>
              Read the daily routine guide <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section id="clinical-pillars" className={styles.hubSection} aria-labelledby="pillars-title">
          <header className="mb-4">
            <h2 id="pillars-title" className={styles.hubHeading}>Go deeper into Ayurveda</h2>
            <p className={styles.lead + " mt-2"}>Find longer readings, classical references, and material for advanced study.</p>
          </header>
          <details className={styles.panel + " " + styles.disclosure}>
            <summary>View the five clinical pillars <ChevronDown size={18} aria-hidden="true" /></summary>
            <ul className="divide-y divide-surfaceBorder">
              {GLOBAL_PILLARS.map(({ slug, tone, title, description, cta, review }) => {
                const underReview = review !== null && !isClinicallyApproved(review);
                return (
                  <li key={slug} data-hub-tone={tone} className="py-4">
                    <h3 className="text-xl">{title}</h3>
                    <p className="mt-2 text-[var(--hub-muted)]">{description}</p>
                    {underReview ? (
                      <Link href={"/atreya/" + slug} className={styles.utilityLink}>Clinical review status <span className="sr-only">for {title}</span></Link>
                    ) : (
                      <Link href={"/atreya/" + slug} className={styles.utilityLink}>{cta} <ArrowRight size={16} aria-hidden="true" /></Link>
                    )}
                  </li>
                );
              })}
            </ul>
            <Link href="/atreya/daily-regimen" className={styles.utilityLink + " border-t border-surfaceBorder"}>
              {isClinicallyApproved("daily-regimen") ? "Study the classical daily regimen" : "Classical daily regimen review status"}
            </Link>
          </details>
        </section>

        <section id="roadmap" className={styles.hubSection + " pb-10"}>
          <details className={styles.panel + " " + styles.disclosure}>
            <summary>The 3-phase Global Hub roadmap <ChevronDown size={18} aria-hidden="true" /></summary>
            <ol className="mt-4 grid gap-5 md:grid-cols-3">
              {STRATEGIC_PHASES.map(({ step, phase, title, description }) => (
                <li key={step} className="border-t border-surfaceBorder pt-3">
                  <p className={styles.label}>Phase {step} · {phase}</p>
                  <h3 className="mt-2 text-xl">{title}</h3>
                  <p className="mt-2 text-sm text-[var(--hub-muted)]">{description}</p>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-sm text-[var(--hub-muted)]">A.T.R.E.Y.A. — Ayurvedic Traditional Research &amp; Education for Youth Abroad. NCISM Curriculum Aligned.</p>
          </details>
        </section>
      </div>
    </div>
  );
}
