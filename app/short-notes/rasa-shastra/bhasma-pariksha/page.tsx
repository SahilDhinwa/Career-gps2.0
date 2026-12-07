import { RASA_SHASTRA_CHAPTERS } from "@/data/shortNotesChapters";
import { ExamNotePage } from "@/components/short-notes/ExamNotePage";
import { NCard, NList } from "@/components/NoteElements";

const SOURCE = "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf";

export default function BhasmaParikshaNotes() {
  return (
    <ExamNotePage
      subject="Rasashastra"
      subjectCode="AyUG-RB"
      chapter={RASA_SHASTRA_CHAPTERS["bhasma-pariksha"]}
      hindiTitle="भस्म की शास्त्रीय परीक्षाएँ"
      backHref="/short-notes/rasa-shastra"
      sourceUrl={SOURCE}
      safetyNote="Classical tests are educational quality concepts, not proof that a home-prepared material is safe. Modern identity, purity, contamination and batch-quality testing remain essential."
      examTargets={[
        "Define the commonly asked tests and state what each observes.",
        "Group fineness/physical tests separately from transformation-related tests.",
        "Differentiate Varitara, Unama, Apunarbhava and Niruttha clearly.",
      ]}
    >
      <NCard title="Physical and fineness-related tests">
        <NList className="list-disc">
          <li><b>Varitara:</b> the Bhasma spreads/floats on the surface of still water.</li>
          <li><b>Unama:</b> a light grain placed on the floating Bhasma layer remains supported; it is considered an extension of Varitara.</li>
          <li><b>Rekhapurnata:</b> fine particles enter and remain in the furrows of the fingers.</li>
          <li><b>Slakshnatva / Sukshmatva:</b> smoothness and fineness without a coarse gritty feel.</li>
          <li><b>Anjana-sannibha:</b> collyrium-like fineness/texture.</li>
          <li><b>Dantagre na kachakacha bhavati:</b> absence of a gritty sensation when assessed by the prescribed classical method.</li>
          <li><b>Varna:</b> attainment of the characteristic colour prescribed for the particular Bhasma.</li>
          <li><b>Nischandratva:</b> absence of visible metallic lustre.</li>
        </NList>
      </NCard>

      <NCard title="Transformation-related tests">
        <NList className="list-disc">
          <li><b>Apunarbhava:</b> inability to regain the original metallic state under the prescribed classical reversal test.</li>
          <li><b>Niruttha:</b> absence of the original metallic/alloying behaviour under the prescribed test.</li>
          <li><b>Gata-rasatva:</b> absence of the characteristic taste expected from incompletely processed material.</li>
          <li><b>Nirdhumatva:</b> absence of smoke where that parameter is applicable.</li>
          <li><b>Niramlata:</b> absence of sour/acid reaction as described for the applicable material/test.</li>
          <li><b>Avami:</b> absence of an emetic response in the classical description.</li>
          <li><b>Jihvagre adahyamanatva:</b> absence of a burning sensation on the tongue in the classical description.</li>
          <li><b>Dadhi/Nimbu Pariksha:</b> material-specific examination using curd or lemon medium; write the prescribed observation for the Bhasma asked.</li>
        </NList>
      </NCard>

      <NCard title="Varitara versus Unama">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-[var(--theme-border)] p-4"><b className="text-[var(--theme-accent)]">Varitara</b><p className="mt-2">Observes whether the Bhasma itself floats/spreads on water.</p></div>
          <div className="border border-[var(--theme-border)] p-4"><b className="text-[var(--theme-accent)]">Unama</b><p className="mt-2">Observes whether that floating layer can support a light grain.</p></div>
        </div>
      </NCard>

      <NCard title="Ten-mark answer order">
        <NList className="list-decimal">
          <li>Definition and purpose of Bhasma Pariksha.</li>
          <li>Physical/fineness tests with observations.</li>
          <li>Transformation-related tests with observations.</li>
          <li>Material-specific tests where relevant.</li>
          <li>Conclude that classical tests do not replace modern analytical quality control.</li>
        </NList>
      </NCard>
    </ExamNotePage>
  );
}
