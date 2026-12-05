import { ShortNotesSubjectHub } from "@/components/short-notes/ShortNotesSubjectHub";

const chapters = [
  {
    title: "Rasapanchaka: Complete Framework",
    subtitle: "Rasa, Guna, Virya, Vipaka and Prabhava in one comparative answer map.",
    href: "/short-notes/dravyaguna/rasapanchaka",
    paper: "Paper 1 • Fundamentals",
  },
  {
    title: "Shadrasa: Six Tastes",
    subtitle: "Mahabhuta composition, chief qualities, Dosha tendency and excess-use recall.",
    href: "/short-notes/dravyaguna/shadrasa",
    paper: "Paper 1 • Rasa",
  },
  {
    title: "Virya, Vipaka & Prabhava",
    subtitle: "Definitions, classifications, distinctions and common examination comparisons.",
    href: "/short-notes/dravyaguna/virya-vipaka-prabhava",
    paper: "Paper 1 • Core Principles",
  },
  {
    title: "General Pharmacology",
    subtitle: "Basic dosage forms and introductory modern pharmacology terminology.",
    href: "/short-notes/dravyaguna/pharmacology",
    paper: "Paper 1 • Pharmacology",
  },
] as const;

export default function DravyagunaShortNotesHub() {
  return (
    <ShortNotesSubjectHub
      title="Dravyaguna Vigyan"
      hindiTitle="द्रव्यगुण विज्ञान"
      subjectCode="AyUG-DG"
      description="High-yield handwritten revision notes for Fundamental Dravyaguna, arranged in the same chapter-first pattern as the established short-note subjects."
      sourceUrl="https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf"
      chapters={chapters}
    />
  );
}
