import { ShortNotesSubjectHub } from "@/components/short-notes/ShortNotesSubjectHub";

const chapters = [
  {
    title: "Prakriya Paribhasha",
    subtitle: "Shodhana, Marana and the frequently compared pharmaceutical-process terms.",
    href: "/short-notes/rasa-shastra/prakriya-paribhasha",
    paper: "Paper 1 • Terminology",
  },
  {
    title: "Bhasma Pariksha",
    subtitle: "Classical examination parameters grouped for short and long answers.",
    href: "/short-notes/rasa-shastra/bhasma-pariksha",
    paper: "Paper 1 • Standardisation",
  },
  {
    title: "Parada Ashta Samskara",
    subtitle: "Correct sequence, purpose and Patana types for rapid examination recall.",
    href: "/short-notes/rasa-shastra/parada-ashta-samskara",
    paper: "Paper 1 • Parada",
  },
  {
    title: "Panchavidha Kashaya Kalpana",
    subtitle: "Svarasa, Kalka, Kvatha, Hima and Phanta in a comparative answer format.",
    href: "/short-notes/rasa-shastra/panchavidha-kashaya-kalpana",
    paper: "Bhaishajya Kalpana",
  },
] as const;

export default function RasaShastraShortNotesHub() {
  return (
    <ShortNotesSubjectHub
      title="Rasashastra & Bhaishajya Kalpana"
      hindiTitle="रसशास्त्र एवं भैषज्य कल्पना"
      subjectCode="AyUG-RB"
      description="Exam-focused handwritten revision notes for terminology, standardisation, Parada concepts and foundational dosage forms."
      sourceUrl="https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf"
      chapters={chapters}
    />
  );
}
