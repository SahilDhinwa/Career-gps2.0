import { DRAVYAGUNA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf";

export default function ViryaVipakaPrabhavaNotes() {
  return (
    <ExamNotePage
      subject="Dravyaguna"
      subjectCode="AyUG-DG"
      chapter={DRAVYAGUNA_CHAPTERS["virya-vipaka-prabhava"]}
      hindiTitle="वीर्य, विपाक एवं प्रभाव"
      backHref="/short-notes/dravyaguna"
      sourceUrl={SOURCE}
      examTargets={[
        "Define each term before writing its classification.",
        "Differentiate when each factor is expressed and what it explains.",
        "Mention the commonly examined Dvividh Virya and Trividh Vipaka models accurately.",
      ]}
    >
      <div className="grid gap-6 md:grid-cols-3">
        <NCard title="Virya">
          <NText className="block">The dominant potency through which a Dravya produces a decisive action.</NText>
          <NAccent className="block">Common exam model: Ushna and Shita</NAccent>
        </NCard>
        <NCard title="Vipaka">
          <NText className="block">The post-digestive effect expressed after digestion and transformation.</NText>
          <NAccent className="block">Madhura, Amla and Katu</NAccent>
        </NCard>
        <NCard title="Prabhava">
          <NText className="block">A specific action that cannot be adequately predicted from Rasa, Guna, Virya and Vipaka.</NText>
          <NAccent className="block">Exceptional/specific action</NAccent>
        </NCard>
      </div>

      <NCard title="Trividh Vipaka — general recall">
        <NList className="list-disc">
          <li><b>Madhura Vipaka:</b> generally associated with Kapha-increasing and Vata–Pitta-pacifying tendency.</li>
          <li><b>Amla Vipaka:</b> generally associated with Pitta-increasing and Vata-pacifying tendency.</li>
          <li><b>Katu Vipaka:</b> generally associated with Vata-increasing and Kapha-pacifying tendency.</li>
        </NList>
        <NText className="block text-sm">Use “general tendency” in answers because the total action remains dependent on the complete Dravya profile.</NText>
      </NCard>

      <NCard title="Most important comparison">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead>
              <tr className="border-b-2 border-[var(--theme-border)]">
                <th className="p-3">Point</th>
                <th className="p-3">Virya</th>
                <th className="p-3">Vipaka</th>
                <th className="p-3">Prabhava</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--theme-border)]/50"><th className="p-3">Meaning</th><td className="p-3">Potency</td><td className="p-3">Post-digestive effect</td><td className="p-3">Specific action</td></tr>
              <tr className="border-b border-[var(--theme-border)]/50"><th className="p-3">Common classification</th><td className="p-3">Ushna / Shita</td><td className="p-3">Madhura / Amla / Katu</td><td className="p-3">No fixed universal numerical list</td></tr>
              <tr><th className="p-3">Exam role</th><td className="p-3">Explains dominant action</td><td className="p-3">Explains transformed result</td><td className="p-3">Explains an otherwise unpredictable result</td></tr>
            </tbody>
          </table>
        </div>
      </NCard>

      <NCard title="Caution for university answers">
        <NText className="block">Some classical teaching traditions discuss broader Virya classifications. State the model requested by the question and follow the terminology prescribed by your university text instead of mixing classifications in one answer.</NText>
      </NCard>
    </ExamNotePage>
  );
}
