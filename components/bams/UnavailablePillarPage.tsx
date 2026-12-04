import Link from "next/link";
import { Construction } from "lucide-react";

const LABELS: Record<string, string> = {
  "mcq-practice": "MCQ practice",
  papers: "Past papers",
  notes: "Revision notes",
  "short-notes": "Handwritten notes",
  practical: "Practical manuals",
};

export function isKnownPillar(section: string): boolean {
  return section in LABELS;
}

export default function UnavailablePillarPage({ prof, section }: { prof: string; section: string }) {
  return (
    <div data-page-main="" className="min-h-[70vh] bg-background px-6 py-20 text-foreground">
      <section className="mx-auto max-w-xl rounded-2xl border border-surfaceBorder bg-surface p-8 text-center">
        <Construction className="mx-auto mb-5 h-10 w-10 text-amber-500" aria-hidden="true" />
        <h1 className="font-heading text-3xl font-bold">{LABELS[section]} is not available yet</h1>
        <p className="mt-4 text-foreground/70">This Prof {prof === "prof-1" ? "I" : "III"} module is a roadmap preview. No study content is currently advertised as active.</p>
        <Link href={`/bams-scholar/${prof}`} className="mt-7 inline-flex font-bold text-primary">Return to command center</Link>
      </section>
    </div>
  );
}
