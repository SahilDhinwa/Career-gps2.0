import { DRAVYAGUNA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf";

export default function RasapanchakaNotes() {
  return (
    <ExamNotePage
      subject="Dravyaguna"
      subjectCode="AyUG-DG"
      chapter={DRAVYAGUNA_CHAPTERS["rasapanchaka"]}
      hindiTitle="रस, गुण, वीर्य, विपाक एवं प्रभाव"
      backHref="/short-notes/dravyaguna"
      sourceUrl={SOURCE}
      examTargets={[
        "Define Rasapanchaka and write all five components in the correct order.",
        "Differentiate the stage and role of Rasa, Virya, Vipaka and Prabhava.",
        "Use one compact comparison table before explaining clinical application.",
      ]}
    >
      <NCard title="Core definition">
        <NText className="block text-lg">
          <NAccent>Rasapanchaka</NAccent> is the five-part Ayurvedic framework used to understand and communicate the action of a Dravya: <b>Rasa, Guna, Virya, Vipaka and Prabhava</b>. The five are studied together; none should be interpreted as the complete action of a substance by itself.
        </NText>
      </NCard>

      <NCard title="Five components at a glance">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-base text-[var(--theme-text)]">
            <thead>
              <tr className="border-b-2 border-[var(--theme-border)]">
                <th className="p-3">Component</th>
                <th className="p-3">Exam meaning</th>
                <th className="p-3">Recall point</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Rasa", "Taste perceived initially", "Six: Madhura, Amla, Lavana, Katu, Tikta, Kashaya"],
                ["Guna", "Qualities of the substance", "Explains functional attributes such as Guru–Laghu and Snigdha–Ruksha"],
                ["Virya", "Dominant potency responsible for decisive action", "Common examination model: Ushna and Shita"],
                ["Vipaka", "Post-digestive effect", "Three: Madhura, Amla and Katu"],
                ["Prabhava", "Specific action not adequately predicted by the preceding factors", "Write only when an exceptional/specific action is being explained"],
              ].map(([component, meaning, recall]) => (
                <tr key={component} className="border-b border-[var(--theme-border)]/50 align-top">
                  <th className="p-3 text-[var(--theme-accent)]">{component}</th>
                  <td className="p-3">{meaning}</td>
                  <td className="p-3">{recall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </NCard>

      <NCard title="How to write the relationship">
        <NList className="list-disc">
          <li><b>Rasa</b> is the immediate gustatory expression.</li>
          <li><b>Guna</b> provides the quality-based basis of action.</li>
          <li><b>Virya</b> expresses the dominant potency during processing/action.</li>
          <li><b>Vipaka</b> describes the post-digestive result.</li>
          <li><b>Prabhava</b> accounts for a specific action when prediction from Rasa–Guna–Virya–Vipaka is insufficient.</li>
        </NList>
        <NText className="block font-bold">Exam line: assess the dominant and mutually supporting factors; avoid deciding a Dravya&apos;s action from taste alone.</NText>
      </NCard>

      <NCard title="Answer-writing skeleton">
        <NList className="list-decimal">
          <li>Definition and enumeration of the five factors.</li>
          <li>One-line explanation of each factor.</li>
          <li>Comparison table showing stage and role.</li>
          <li>Interrelationship and the place of Prabhava.</li>
          <li>One teacher-approved classical example if specifically asked.</li>
        </NList>
      </NCard>
    </ExamNotePage>
  );
}
