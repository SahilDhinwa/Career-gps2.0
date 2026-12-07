import { DRAVYAGUNA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf";

const rasas = [
  ["Madhura (sweet)", "Prithvi + Jala", "Vata↓ Pitta↓ Kapha↑"],
  ["Amla (sour)", "Prithvi + Agni", "Vata↓ Pitta↑ Kapha↑"],
  ["Lavana (salty)", "Jala + Agni", "Vata↓ Pitta↑ Kapha↑"],
  ["Katu (pungent)", "Agni + Vayu", "Vata↑ Pitta↑ Kapha↓"],
  ["Tikta (bitter)", "Vayu + Akasha", "Vata↑ Pitta↓ Kapha↓"],
  ["Kashaya (astringent)", "Prithvi + Vayu", "Vata↑ Pitta↓ Kapha↓"],
] as const;

export default function ShadrasaNotes() {
  return (
    <ExamNotePage
      subject="Dravyaguna"
      subjectCode="AyUG-DG"
      chapter={DRAVYAGUNA_CHAPTERS["shadrasa"]}
      hindiTitle="षड्रस — महाभूत एवं दोष प्रभाव"
      backHref="/short-notes/dravyaguna"
      sourceUrl={SOURCE}
      examTargets={[
        "Enumerate all six Rasa without changing the classical order.",
        "Reproduce the Mahabhuta composition and general Dosha tendency table.",
        "Mention Atiyoga as excess-use effects rather than treating the table as a prescription.",
      ]}
    >
      <NCard title="Classical order">
        <NText className="block text-center text-xl font-bold">Madhura → Amla → Lavana → Katu → Tikta → Kashaya</NText>
        <NText className="block">Write this sequence first in SAQ/LAQ answers; it prevents omissions and makes the later table easy to check.</NText>
      </NCard>

      <NCard title="Mahabhuta and general Dosha tendency">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead>
              <tr className="border-b-2 border-[var(--theme-border)]">
                <th className="p-3">Rasa</th>
                <th className="p-3">Predominant Mahabhuta</th>
                <th className="p-3">General tendency</th>
              </tr>
            </thead>
            <tbody>
              {rasas.map(([rasa, mahabhuta, dosha]) => (
                <tr key={rasa} className="border-b border-[var(--theme-border)]/50">
                  <th className="p-3 text-[var(--theme-accent)]">{rasa}</th>
                  <td className="p-3">{mahabhuta}</td>
                  <td className="p-3 font-bold">{dosha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <NText className="block text-sm">↑ indicates a general increasing tendency and ↓ a general pacifying tendency. Actual action depends on the full Rasapanchaka, dose, preparation and context.</NText>
      </NCard>

      <NCard title="High-yield grouping">
        <NList className="list-disc">
          <li><b>Vata-pacifying:</b> Madhura, Amla and Lavana.</li>
          <li><b>Pitta-pacifying:</b> Madhura, Tikta and Kashaya.</li>
          <li><b>Kapha-pacifying:</b> Katu, Tikta and Kashaya.</li>
          <li><b>Broadly nourishing group:</b> Madhura is the chief recall point.</li>
          <li><b>Broadly reducing/drying group:</b> Katu, Tikta and Kashaya are commonly compared.</li>
        </NList>
      </NCard>

      <NCard title="Atiyoga answer rule">
        <NText className="block">For each Rasa, write normal action first and then the consequence of excessive use. In an examination, clearly label excess-use effects as <b>Atiyoga</b>; do not present them as inevitable effects of ordinary dietary exposure.</NText>
      </NCard>
    </ExamNotePage>
  );
}
