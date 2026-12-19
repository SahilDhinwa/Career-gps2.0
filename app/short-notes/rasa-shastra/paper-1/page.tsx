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

const PAPER1_CHAPTERS: readonly ChapterItem[] = [
  {
    name: "Chapter 1: Chronological Development of Ayurvediya Aushadhi Nirmana (इतिहास, रसशाला एवं भेषजागार)",
    marks: "5 Marks",
    link: "/short-notes/rasa-shastra/paper-1/chapter-1",
    status: "Active",
  },
  {
    name: "Chapter 2: Paribhasha (Terminology / परिभाषा प्रकरण)",
    marks: "10 Marks",
    link: "/short-notes/rasa-shastra/paper-1/chapter-2",
    status: "Active",
  },
  {
    name: "Chapter 3: Adharbhuta Siddhanta (आधारभूत सिद्धांत)",
    marks: "5 Marks",
    link: "/short-notes/rasa-shastra/paper-1/chapter-3",
    status: "Active",
  },
 {
    name: "Chapter 4: Yantropakaranani - I (Equipments & Machineries / यन्त्रोपकरणानि-I)",
    marks: "5 Marks",
    link: "/short-notes/rasa-shastra/paper-1/chapter-4",
    status: "Active",
  },
  {
    name: "Chapter 5: Yantropakaranani - II (Puta, Musha, Koshthi, Fuel & Heating Devices)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 6: Kalpana Nirmana - I (Primary & Secondary Dosage Forms)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 7: Kalpana Nirmana - II (Avaleha, Sneha, Sandhana & Pathya Kalpana)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 8: Rasa Dravya Parichaya - I (Must-to-Know Drugs)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 9: Rasa Dravya Parichaya - II (Desirable-to-Know Drugs)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 10: Rasa Dravya Parichaya - III (Nice-to-Know Drugs)",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 11: Kalpana Nirmana - III (Sharkara, Gudapaka, Lavana, Kshara, Ayaskriti & Lepa)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 12: Chaturvidha Rasayana (Kharaliya, Parpati, Kupipakwa & Pottali)",
    marks: "10 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 13: Current & Emerging Trends in Ayurvedic Pharmaceuticals",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
  {
    name: "Chapter 14: GMP (Schedule T) & Regulatory Aspects of Ayurvedic Drugs",
    marks: "5 Marks",
    link: "#",
    status: "Draft",
  },
];

export default function RasaShastraPaper1Hub() {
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

      <HandwrittenTitle badge="Paper 1 · AyUG-RB">
        Ayurvediya Aushadhi Nirmana Vigyana
      </HandwrittenTitle>

      <div className="relative mt-12">
        <div className="mb-6 flex items-center gap-4 text-2xl">
          <HandwrittenBox>Paper 1 Chapters (14 Topics · 100 Marks)</HandwrittenBox>
          <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
        </div>

        <ul className="space-y-4 pl-4 text-lg font-medium md:pl-12 md:text-xl">
          {PAPER1_CHAPTERS.map((topic) => (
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
