import Link from "next/link";
import { ArrowLeft, ClipboardList, FlaskConical } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NText } from "@/components/NoteElements";

const CORE_TOPICS = [
  {
    name: "Prakriya & Paribhasha (शोधन, मारण एवं प्रक्रिया-परिभाषाएँ)",
    link: "/short-notes/rasa-shastra/prakriya-paribhasha",
  },
  {
    name: "Parada Ashta Samskara (पारद अष्ट संस्कार)",
    link: "/short-notes/rasa-shastra/parada-ashta-samskara",
  },
  {
    name: "Panchavidha Kashaya Kalpana (पञ्चविध कषाय कल्पना)",
    link: "/short-notes/rasa-shastra/panchavidha-kashaya-kalpana",
  },
  {
    name: "Bhasma Pariksha (भस्म परीक्षा)",
    link: "/short-notes/rasa-shastra/bhasma-pariksha",
  },
] as const;

export default function RasaShastraShortNotesHub() {
  return (
    <HandwrittenCanvas layout="index">
      <div className="mb-8 pt-4">
        <Link
          href="/short-notes"
          className="inline-flex items-center gap-2 font-sans text-lg font-bold text-[var(--theme-text)] opacity-70 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100"
        >
          <ArrowLeft className="h-5 w-5" /> Back to Master Index
        </Link>
      </div>

      <HandwrittenTitle badge="Rasashastra · AyUG-RB">
        रसशास्त्र एवं भैषज्य कल्पना
      </HandwrittenTitle>

      <NText className="mx-auto mb-10 block max-w-2xl text-center text-xl font-bold leading-relaxed">
        NCISM Second Professional BAMS syllabus notes divided into Paper 1 and
        Paper 2, with diagrams and exam-ready tables.
      </NText>

      {/* PAPER 1 & PAPER 2 CARDS (MATCHING SWASTH VRITTA LAYOUT) */}
      <div className="mx-auto mb-12 max-w-2xl space-y-6">
        <Link
          href="/short-notes/rasa-shastra/paper-1"
          className="block transform transition-transform hover:scale-[1.02]"
        >
          <NCard title="Paper 1: Ayurvediya Aushadhi Nirmana Vigyana (100 Marks)">
            <p className="font-medium opacity-80">
              14 Chapters — Chronological History, Rasashala, Paribhasha,
              Yantra-Musha-Puta, Kalpana Nirmana, Rasa Dravya Parichaya,
              Chaturvidha Rasayana, Cosmetics &amp; GMP (Schedule T).
            </p>
          </NCard>
        </Link>

        <Link
          href="/short-notes/rasa-shastra/paper-2"
          className="block transform transition-transform hover:scale-[1.02]"
        >
          <NCard title="Paper 2: Ayurvediya Aushadhi Prayoga Vigyana (100 Marks)">
            <p className="font-medium opacity-80">
              12 Chapters — Single Drugs, Bhasma &amp; Pishti, Compound
              Formulations (Aushadhi Kalpa I &amp; II), Nutraceuticals, Anupana,
              Routes of Administration, Rational Prescribing &amp;
              Pharmacovigilance.
            </p>
          </NCard>
        </Link>
      </div>

      {/* FEATURED QUICK LINKS */}
      <div className="mx-auto mb-12 grid max-w-4xl grid-cols-1 gap-4 font-sans md:grid-cols-2">
        <Link href="/bams-hub/practical/rasa-shastra" className="group block">
          <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl border-2 border-[var(--theme-accent)]/40 bg-[var(--theme-accent)]/10 p-5 shadow-sm transition-all duration-300 hover:border-[var(--theme-accent)]">
            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-accent)]/30 bg-[var(--theme-accent)]/20 transition-transform group-hover:scale-110">
                <FlaskConical className="h-6 w-6 text-[var(--theme-accent)]" />
              </div>
              <div>
                <span className="mb-1 block text-[10px] font-black uppercase tracking-widest text-[var(--theme-accent)]">
                  Practical &amp; Viva (200 Marks)
                </span>
                <h3 className="mb-1 text-lg font-bold text-[var(--theme-text)]">
                  Rasashastra Practical Hub
                </h3>
                <p className="text-sm font-medium text-[var(--theme-text)] opacity-70">
                  Spotting, SOPs, Yantra, Musha, Puta &amp; Viva prep.
                </p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/mcq-practice/rasa-shastra" className="group block">
          <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/10 p-5 shadow-sm transition-all duration-300 hover:border-emerald-500">
            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/20 transition-transform group-hover:scale-110">
                <ClipboardList className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <span className="mb-1 block text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  Chapter Practice
                </span>
                <h3 className="mb-1 text-lg font-bold text-[var(--theme-text)]">
                  Rasashastra MCQ Practice
                </h3>
                <p className="text-sm font-medium text-[var(--theme-text)] opacity-70">
                  Chapter-wise objective drills for BAMS &amp; AIAPGET.
                </p>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* CORE QUICK-REVISION TOPIC PAGES */}
      <div className="relative">
        <div className="mb-6 flex items-center gap-4 text-2xl">
          <HandwrittenBox>Core Topic Revision (Quick Notes)</HandwrittenBox>
          <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
        </div>
        <ul className="space-y-4 pl-4 text-lg font-medium md:pl-12 md:text-xl">
          {CORE_TOPICS.map((topic) => (
            <li key={topic.link} className="flex flex-wrap items-center gap-3">
              <NAccent className="font-bold">→</NAccent>
              <Link
                href={topic.link}
                className="font-bold text-[var(--theme-text)] underline decoration-[var(--theme-border)] underline-offset-4 opacity-85 transition-all hover:text-[var(--theme-accent)] hover:decoration-[var(--theme-accent)] hover:opacity-100"
              >
                {topic.name}
              </Link>
              <span className="ml-1 rounded-sm border border-emerald-600/50 bg-transparent px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 md:text-xs">
                Active
              </span>
            </li>
          ))}
        </ul>
      </div>
    </HandwrittenCanvas>
  );
}
