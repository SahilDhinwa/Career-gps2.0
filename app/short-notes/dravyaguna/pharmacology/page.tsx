import { DRAVYAGUNA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf";

export default function PharmacologyNotes() {
  return (
    <ExamNotePage
      subject="Dravyaguna"
      subjectCode="AyUG-DG"
      chapter={DRAVYAGUNA_CHAPTERS["pharmacology"]}
      hindiTitle="औषध-गतिकी एवं औषध-क्रिया के मूल सिद्धान्त"
      backHref="/short-notes/dravyaguna"
      sourceUrl={SOURCE}
      examTargets={[
        "Differentiate pharmacokinetics from pharmacodynamics in the first paragraph.",
        "Write ADME in the correct sequence and define bioavailability.",
        "Classify dosage forms and routes before discussing advantages or examples.",
      ]}
    >
      <NCard title="Two core definitions">
        <NList className="list-disc">
          <li><b>Pharmacokinetics:</b> what the body does to a drug—<NAccent>absorption, distribution, metabolism and excretion (ADME)</NAccent>.</li>
          <li><b>Pharmacodynamics:</b> what a drug does to the body, including its biochemical or physiological effects and mechanism of action.</li>
        </NList>
      </NCard>

      <NCard title="ADME answer map">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead><tr className="border-b-2 border-[var(--theme-border)]"><th className="p-3">Stage</th><th className="p-3">Exam meaning</th><th className="p-3">Key recall</th></tr></thead>
            <tbody>
              {[
                ["Absorption", "Movement from the administration site into systemic circulation", "Route, formulation and first-pass effect may alter exposure"],
                ["Distribution", "Reversible movement between blood and tissues", "Blood flow, barriers and protein binding matter"],
                ["Metabolism", "Enzymatic conversion, commonly in the liver", "May inactivate, activate or produce metabolites"],
                ["Excretion", "Removal of drug or metabolites", "Kidney is a major route; other routes also exist"],
              ].map(([stage, meaning, recall]) => (
                <tr key={stage} className="border-b border-[var(--theme-border)]/50 align-top"><th className="p-3 text-[var(--theme-accent)]">{stage}</th><td className="p-3">{meaning}</td><td className="p-3">{recall}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </NCard>

      <NCard title="Dosage forms and routes">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <NAccent className="mb-2 block text-lg">Common dosage-form groups</NAccent>
            <NList className="list-disc">
              <li>Solid: tablets, capsules and powders</li>
              <li>Liquid: solutions, suspensions and emulsions</li>
              <li>Semisolid: ointments, creams and gels</li>
              <li>Inhaled/aerosol and other specialised forms</li>
            </NList>
          </div>
          <div>
            <NAccent className="mb-2 block text-lg">Common route groups</NAccent>
            <NList className="list-disc">
              <li>Enteral: oral, sublingual/buccal and rectal</li>
              <li>Parenteral: intravenous, intramuscular and subcutaneous</li>
              <li>Topical or transdermal</li>
              <li>Inhalational and other local routes</li>
            </NList>
          </div>
        </div>
      </NCard>

      <NCard title="Bioavailability and drug action">
        <NText className="block"><b>Bioavailability</b> is the fraction of an administered dose that reaches systemic circulation unchanged, together with the rate at which it becomes available. Intravenous administration is treated as 100% bioavailable.</NText>
        <NText className="block"><b>Mechanism of action</b> describes how a drug produces its effect—for example through a receptor, enzyme, ion channel, transporter or a physicochemical action.</NText>
      </NCard>

      <NCard title="Ten-mark answer skeleton">
        <NList className="list-decimal">
          <li>Define pharmacology, pharmacokinetics and pharmacodynamics.</li>
          <li>Draw the ADME sequence and explain each step.</li>
          <li>Classify dosage forms and administration routes with examples.</li>
          <li>Define dose, mechanism of action and bioavailability.</li>
          <li>Add only the drug-class examples requested in the question.</li>
        </NList>
      </NCard>
    </ExamNotePage>
  );
}
