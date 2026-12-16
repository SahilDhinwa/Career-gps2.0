import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent } from "@/components/NoteElements";

type ChapterItem = {
  name: string;
  marks: string;
  link: string;
  status: "Active" | "Draft";
};

const PAPER2_CHAPTERS: readonly ChapterItem[] = [
  {
    name: "Chapter 1: Aushadhi Prayoga Vigyana (Prashasta Bheshaja Lakshana)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 2: Single Drug (Herbal & Mineral — Guduchi, Amalaki, Bhallataka, Gandhaka, Gairika)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 3: Single Drug (Bhasma, Shuddha & Pishti)",
    marks: "15 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 4: Aushadhi Kalpa - I (Compound Rasa Formulations)",
    marks: "15 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 5: Aushadhi Kalpa - II (Compound Herbal Formulations)",
    marks: "15 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 6: Dosage Forms & Cosmetic Products",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 7: Nutraceuticals (Ayurvedic Rasayana & Dietetic Perspectives)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 8: Anupana Prayoga for Aushadhi Kalpa",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 9: Aushadhi Prayoga Marga (Routes of Administration)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 10: Rational Prescription & Safe Dispensing (NABH Guidelines)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 11: Traditional & Local Health Practices (TKDL)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 12: Pharmacovigilance for Ayurveda Drugs (ADR & ASU&H Programme)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
];

export default function RasaShastraPaper2Hub() {
  return (
    <HandwrittenCanvas layout="index">
      <div className="mb-8 pt-4">
        <Link
          href="/short-notes/rasa-shastra"
          className="inline-flex items-center gap-2 font-sans text-lg font-bold text-[var(--theme-text)] opacity-70 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100"
        >
          <ArrowLeft className="h-5 w-5" /> Back to Rasashastra Hub
        </Link>
      </div>

      <HandwrittenTitle badge="Paper 2 · AyUG-RB">
        Ayurvediya Aushadhi Prayoga Vigyana
      </HandwrittenTitle>

      <div className="relative mt-12">
        <div className="mb-6 flex items-center gap-4 text-2xl">
          <HandwrittenBox>Paper 2 Chapters (12 Topics · 100 Marks)</HandwrittenBox>
          <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
        </div>

        <ul className="space-y-4 pl-4 text-lg font-medium md:pl-12 md:text-xl">
          {PAPER2_CHAPTERS.map((topic) => (
            <li key={topic.name} className="flex flex-wrap items-center gap-2.5">
              <NAccent className="font-bold">→</NAccent>

              {topic.status === "Active" ? (
                <Link
                  href={topic.link}
                  className="font-bold text-[var(--theme-text)] underline decoration-[var(--theme-border)] underline-offset-4 opacity-90 transition-all hover:text-[var(--theme-accent)] hover:decoration-[var(--theme-accent)] hover:opacity-100"
                >
                  {topic.name}
                </Link>
              ) : (
                <span className="text-[var(--theme-text)] opacity-55">
                  {topic.name}
                </span>
              )}

              <span className="rounded-sm border border-[var(--theme-border)]/50 px-2 py-0.5 font-sans text-[10px] font-bold opacity-70">
                {topic.marks}
              </span>

              {topic.status === "Active" ? (
                <span className="rounded-sm border border-emerald-600/50 bg-transparent px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 md:text-xs">
                  Active
                </span>
              ) : (
                <span className="rounded-sm border border-[var(--theme-text)]/30 bg-transparent px-2 py-0.5 font-sans text-[9px] font-bold uppercase tracking-wider text-[var(--theme-text)] opacity-45 md:text-[10px]">
                  Draft
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </HandwrittenCanvas>
  );
}
