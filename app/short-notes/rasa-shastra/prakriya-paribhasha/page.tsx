import { RASA_SHASTRA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf";

const terms = [
  ["Swedana", "Processing through a prescribed heated liquid/steam environment"],
  ["Mardana", "Sustained triturating or grinding with a prescribed medium"],
  ["Dhalana", "Pouring a molten material into a prescribed liquid medium"],
  ["Nirvapa", "Heating and quenching in a prescribed medium"],
  ["Nirjaleekarana", "Removal of moisture or water by the prescribed controlled process"],
  ["Nimajjana", "Immersion or soaking in a prescribed medium"],
  ["Bhavana", "Trituration after addition of a prescribed liquid until the stated end point"],
  ["Bharjana", "Controlled roasting or frying process"],
] as const;

export default function PrakriyaParibhashaNotes() {
  return (
    <ExamNotePage
      subject="Rasashastra"
      subjectCode="AyUG-RB"
      chapter={RASA_SHASTRA_CHAPTERS["prakriya-paribhasha"]}
      hindiTitle="शोधन, मारण एवं प्रमुख प्रक्रिया-परिभाषाएँ"
      backHref="/short-notes/rasa-shastra"
      sourceUrl={SOURCE}
      safetyNote="These are theory notes, not manufacturing instructions. Rasaushadhi processing must occur only in an authorised teaching or manufacturing facility under qualified supervision."
      examTargets={[
        "Differentiate Samanya and Vishesha Shodhana.",
        "Define the principal Shodhana techniques in one line each.",
        "Enumerate the Marana methods listed in the curriculum without writing an unsupervised recipe.",
      ]}
    >
      <NCard title="Shodhana — examination definition">
        <NText className="block text-lg"><b>Shodhana</b> is a prescribed pharmaceutical processing step used to make a raw material suitable for the next stage by addressing specified impurities, undesirable qualities or processing requirements. It is not accurately translated as simple washing.</NText>
        <NList className="list-disc">
          <li><b>Samanya Shodhana:</b> a general method applied to a class or group of materials.</li>
          <li><b>Vishesha Shodhana:</b> a material-specific method selected for a particular substance.</li>
        </NList>
      </NCard>

      <NCard title="Frequently compared process terms">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead><tr className="border-b-2 border-[var(--theme-border)]"><th className="p-3">Term</th><th className="p-3">Core process idea</th></tr></thead>
            <tbody>
              {terms.map(([term, meaning]) => (
                <tr key={term} className="border-b border-[var(--theme-border)]/50"><th className="p-3 text-[var(--theme-accent)]">{term}</th><td className="p-3">{meaning}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </NCard>

      <NCard title="Marana — core points">
        <NText className="block"><b>Marana</b> is the prescribed conversion of a processed mineral/metal material into the intended Bhasma form, followed by the relevant end-point and quality examinations.</NText>
        <NList className="list-disc">
          <li>Agnipaka method</li>
          <li>Putapaka method</li>
          <li>Kupipakwa method</li>
          <li>Bhanupaka method</li>
          <li>Swanga-shita as the prescribed self-cooling stage/end-point consideration</li>
        </NList>
      </NCard>

      <NCard title="Shodhana versus Marana">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead><tr className="border-b-2 border-[var(--theme-border)]"><th className="p-3">Point</th><th className="p-3">Shodhana</th><th className="p-3">Marana</th></tr></thead>
            <tbody>
              <tr className="border-b border-[var(--theme-border)]/50"><th className="p-3">Position</th><td className="p-3">Preparatory/conditioning stage</td><td className="p-3">Conversion to the intended Bhasma form</td></tr>
              <tr className="border-b border-[var(--theme-border)]/50"><th className="p-3">Selection</th><td className="p-3">General or material-specific</td><td className="p-3">Material- and formulation-specific</td></tr>
              <tr><th className="p-3">Verification</th><td className="p-3">Specified Shuddha-lakshana/end point</td><td className="p-3">Bhasma Pariksha and applicable quality controls</td></tr>
            </tbody>
          </table>
        </div>
      </NCard>
    </ExamNotePage>
  );
}
