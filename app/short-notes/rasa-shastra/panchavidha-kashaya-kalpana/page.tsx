import { RASA_SHASTRA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf";

const kalpanas = [
  ["Svarasa", "Expressed juice", "Fresh material is processed and its liquid portion expressed"],
  ["Kalka", "Wet paste", "Material is triturated into a paste"],
  ["Kvatha", "Decoction", "Extraction using boiling and reduction"],
  ["Hima", "Cold infusion", "Extraction by prolonged contact with cold/room-temperature water"],
  ["Phanta", "Hot infusion", "Hot water is added, followed by covered infusion and filtration"],
] as const;

export default function PanchavidhaKashayaNotes() {
  return (
    <ExamNotePage
      subject="Rasashastra"
      subjectCode="AyUG-RB"
      chapter={RASA_SHASTRA_CHAPTERS["panchavidha-kashaya-kalpana"]}
      hindiTitle="स्वरस, कल्क, क्वाथ, हिम एवं फाण्ट"
      backHref="/short-notes/rasa-shastra"
      sourceUrl={SOURCE}
      safetyNote="The page gives examination principles, not patient-specific preparation, dose or administration advice. Exact proportions and procedures must follow the prescribed formulary/text and supervised practical teaching."
      examTargets={[
        "Enumerate the five primary Kalpana in the correct order.",
        "Differentiate Kvatha, Hima and Phanta by heat and extraction method.",
        "Write preparation principle, filtration/end form and one prescribed example when asked.",
      ]}
    >
      <NCard title="The five primary dosage forms">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead><tr className="border-b-2 border-[var(--theme-border)]"><th className="p-3">Kalpana</th><th className="p-3">Form</th><th className="p-3">Preparation principle</th></tr></thead>
            <tbody>
              {kalpanas.map(([name, form, principle]) => (
                <tr key={name} className="border-b border-[var(--theme-border)]/50"><th className="p-3 text-[var(--theme-accent)]">{name}</th><td className="p-3">{form}</td><td className="p-3">{principle}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </NCard>

      <NCard title="Most asked comparison">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="border border-[var(--theme-border)] p-4"><b className="text-[var(--theme-accent)]">Kvatha</b><p className="mt-2">Direct boiling with reduction.</p></div>
          <div className="border border-[var(--theme-border)] p-4"><b className="text-[var(--theme-accent)]">Hima</b><p className="mt-2">Cold infusion; no boiling.</p></div>
          <div className="border border-[var(--theme-border)] p-4"><b className="text-[var(--theme-accent)]">Phanta</b><p className="mt-2">Hot-water infusion; not prolonged boiling.</p></div>
        </div>
      </NCard>

      <NCard title="Answer-writing sequence">
        <NList className="list-decimal">
          <li>Definition of Kashaya Kalpana in the pharmaceutical context.</li>
          <li>Enumeration: Svarasa, Kalka, Kvatha, Hima and Phanta.</li>
          <li>Comparative table showing raw form, heat and extraction principle.</li>
          <li>Upakalpana and examples only as required by the question.</li>
          <li>Standard operating procedure, dose, Anupana and shelf-life only from the prescribed source.</li>
        </NList>
      </NCard>

      <NCard title="Common mistake">
        <NText className="block">Do not place Avaleha, Vati or Arka inside the five primary names. They are important dosage forms, but the Panchavidha list itself remains Svarasa, Kalka, Kvatha, Hima and Phanta.</NText>
      </NCard>
    </ExamNotePage>
  );
}
