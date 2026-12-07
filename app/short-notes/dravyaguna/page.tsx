import { ShortNotesSubjectHub } from "@/components/short-notes/ShortNotesSubjectHub";

import { DRAVYAGUNA_CHAPTERS } from "@/data/shortNotesChapters";

export default function DravyagunaShortNotesHub() {
  return (
    <ShortNotesSubjectHub
      title="Dravyaguna Vigyan"
      hindiTitle="द्रव्यगुण विज्ञान"
      subjectCode="AyUG-DG"
      description="High-yield handwritten revision notes for Fundamental Dravyaguna, organised in chapter order."
      sourceUrl="https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf"
      chapters={Object.values(DRAVYAGUNA_CHAPTERS)}
    />
  );
}
