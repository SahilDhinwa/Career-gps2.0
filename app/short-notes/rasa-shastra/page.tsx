import { ShortNotesSubjectHub } from "@/components/short-notes/ShortNotesSubjectHub";

import { RASA_SHASTRA_CHAPTERS } from "@/data/shortNotesChapters";

export default function RasaShastraShortNotesHub() {
  return (
    <ShortNotesSubjectHub
      title="Rasashastra & Bhaishajya Kalpana"
      hindiTitle="रसशास्त्र एवं भैषज्य कल्पना"
      subjectCode="AyUG-RB"
      description="Exam-focused handwritten revision notes for terminology, standardisation, Parada concepts and foundational dosage forms."
      sourceUrl="https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf"
      chapters={Object.values(RASA_SHASTRA_CHAPTERS)}
    />
  );
}
