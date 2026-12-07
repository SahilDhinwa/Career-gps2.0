import { RASA_SHASTRA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf";

const sequence = ["Swedana", "Mardana", "Murchchhana", "Utthapana", "Patana", "Rodhana", "Niyamana", "Dipana"] as const;

export default function ParadaAshtaSamskaraNotes() {
  return (
    <ExamNotePage
      subject="Rasashastra"
      subjectCode="AyUG-RB"
      chapter={RASA_SHASTRA_CHAPTERS["parada-ashta-samskara"]}
      hindiTitle="पारद के अष्ट संस्कार"
      backHref="/short-notes/rasa-shastra"
      sourceUrl={SOURCE}
      safetyNote="This page teaches terminology and sequence only. Mercury handling or processing is hazardous and must never be attempted outside an authorised laboratory with qualified supervision and regulatory controls."
      examTargets={[
        "Write all eight Samskara in the correct sequence.",
        "Recall Urdhva, Adhah and Tiryak as the three Patana directions.",
        "Do not confuse Murchchhana, Utthapana and Dipana in sequence questions.",
      ]}
    >
      <NCard title="Correct sequence">
        <ol className="grid gap-3 text-lg text-[var(--theme-text)] sm:grid-cols-2 md:grid-cols-4">
          {sequence.map((item, index) => (
            <li key={item} className="border-2 border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/50 p-4 text-center font-bold">
              <span className="block font-sans text-sm text-[var(--theme-accent)]">{index + 1}</span>{item}
            </li>
          ))}
        </ol>
      </NCard>

      <NCard title="One-line recall meanings">
        <NList className="list-disc">
          <li><b>Swedana:</b> prescribed heating/sudation stage.</li>
          <li><b>Mardana:</b> sustained triturating stage with the stated medium.</li>
          <li><b>Murchchhana:</b> processing intended to alter the specified undesirable characteristics/state.</li>
          <li><b>Utthapana:</b> restoration/recovery of Parada after Murchchhana.</li>
          <li><b>Patana:</b> directional distillation/sublimation-based separation stage.</li>
          <li><b>Rodhana:</b> prescribed restraining/conditioning stage.</li>
          <li><b>Niyamana:</b> controlled regulation of mobility/behaviour.</li>
          <li><b>Dipana:</b> final activation or enhancement stage in the eightfold sequence.</li>
        </NList>
      </NCard>

      <NCard title="Patana — three directions">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="border border-[var(--theme-border)] p-4 text-center"><b className="text-[var(--theme-accent)]">Urdhva Patana</b><p className="mt-2">Upward collection direction</p></div>
          <div className="border border-[var(--theme-border)] p-4 text-center"><b className="text-[var(--theme-accent)]">Adhah Patana</b><p className="mt-2">Downward collection direction</p></div>
          <div className="border border-[var(--theme-border)] p-4 text-center"><b className="text-[var(--theme-accent)]">Tiryak Patana</b><p className="mt-2">Lateral/transverse collection direction</p></div>
        </div>
      </NCard>

      <NCard title="Exam trap">
        <NText className="block font-bold">Jarana and Murchchhana are separately discussed process concepts in the syllabus; do not insert Jarana into the eight-item Ashta Samskara sequence.</NText>
      </NCard>
    </ExamNotePage>
  );
}
