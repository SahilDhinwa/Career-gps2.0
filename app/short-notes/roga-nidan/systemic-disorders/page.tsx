import { HandwrittenCanvas, HandwrittenTitle, HandwrittenBox } from "@/components/HandwrittenCanvas";
import { NText, NAccent } from "@/components/NoteElements";

const SYSTEMIC_TOPICS = [
  {
    num: "1",
    title: "Rheumatic Fever",
    subtitle: "Autoimmune Inflammatory Disease",
    intro: "An inflammatory disease that can develop if a throat infection (like strep throat) is not fully treated. It can cause serious inflammation in the heart, joints, brain, and skin.",
    cause: "An abnormal immune system response to an infection with Group A Streptococcus bacteria. The immune system gets confused and attacks the body's own healthy tissues.",
    types: [
      { name: "Acute Rheumatic Fever", desc: "The initial illness causing severe joint pain, fever, and subcutaneous nodules." },
      { name: "Rheumatic Heart Disease", desc: "Long-term, permanent damage to the heart valves (especially the mitral valve) caused by the initial fever." }
    ],
    tests: "Blood tests like the ASO titer (Anti-Streptolysin O) to check for recent strep antibodies, and an Echocardiogram to assess heart valve damage."
  },
  {
    num: "2",
    title: "Ascites",
    subtitle: "Abdominal Fluid Accumulation",
    intro: "The abnormal buildup of fluid in the peritoneal cavity (abdomen). This extra fluid makes the belly swell significantly and can cause pain, tightness, or difficulty breathing.",
    cause: "Most commonly caused by severe, chronic liver disease (cirrhosis) leading to portal hypertension. Other causes include severe heart failure, kidney failure, or abdominal cancers.",
    types: [
      { name: "High-SAAG ascites", desc: "SAAG ≥1.1 g/dL usually indicates portal hypertension, commonly from cirrhosis or cardiac disease." },
      { name: "Low-SAAG ascites", desc: "SAAG <1.1 g/dL suggests a non-portal-hypertensive cause such as peritoneal malignancy, tuberculosis or pancreatic disease." }
    ],
    tests: "Abdominal Ultrasound (to visually confirm/quantify fluid buildup), and Diagnostic Paracentesis (tapping the belly to test the fluid's SAAG gradient and cell count)."
  },
  {
    num: "3",
    title: "Diabetes Mellitus",
    subtitle: "Chronic Hyperglycemia",
    intro: "A chronic metabolic disease that occurs when blood glucose is too high. Persistent high sugar causes severe microvascular and macrovascular damage (nerves, eyes, kidneys, heart).",
    cause: "The pancreas either doesn't make enough insulin (the hormone that shuttles sugar into cells) or the body's cells become highly resistant to the insulin it does make.",
    types: [
      { name: "Type 1", desc: "An autoimmune condition where the body mistakenly destroys the beta cells of the pancreas (absolute insulin deficiency)." },
      { name: "Type 2", desc: "The body becomes resistant to insulin (most common, strongly linked to lifestyle, diet, genetics, and obesity)." },
      { name: "Gestational", desc: "Diabetes first diagnosed during pregnancy that is not clearly overt diabetes existing before pregnancy." }
    ],
    tests: "Diagnostic thresholds in nonpregnant adults include fasting plasma glucose ≥126 mg/dL or laboratory HbA1c ≥6.5% (plus other accepted criteria). Unless classic hyperglycaemic symptoms/crisis are present, diagnosis requires confirmation with a second abnormal result. Pregnancy uses different testing criteria."
  },
  {
    num: "4",
    title: "Pancreatitis",
    subtitle: "Pancreatic Gland Inflammation",
    intro: "Severe inflammation of the pancreas, causing intense upper abdominal pain that classically radiates straight to the back, accompanied by nausea and vomiting.",
    cause: "Most commonly caused by gallstones blocking the ampulla of Vater (biliary pancreatitis) or chronic heavy alcohol consumption.",
    types: [
      { name: "Acute", desc: "Sudden inflammation managed with assessment of severity, goal-directed fluids when needed, analgesia and early oral/enteral feeding as tolerated; routine prolonged fasting is not recommended." },
      { name: "Chronic", desc: "Long-lasting, smoldering inflammation that permanently fibroses and destroys the pancreas over time." }
    ],
    tests: "Acute pancreatitis is generally diagnosed when at least 2 of 3 are present: characteristic pain, lipase/amylase ≥3× the upper limit of normal, or characteristic imaging. Ultrasound assesses gallstones; CT is reserved for diagnostic uncertainty or complications rather than being automatic."
  },
  {
    num: "5",
    title: "Myocardial Infarction",
    subtitle: "Heart Attack",
    intro: "A life-threatening emergency in which myocardial injury/necrosis results from acute ischemia. Coronary blood flow may be severely reduced or completely blocked, and some infarctions occur from oxygen supply-demand mismatch rather than plaque rupture.",
    cause: "The common type 1 MI follows atherosclerotic plaque disruption and coronary thrombosis. Other MIs result from an oxygen supply-demand imbalance, coronary spasm/embolism, spontaneous dissection or complications of a cardiac procedure.",
    types: [
      { name: "STEMI", desc: "MI with persistent ST-segment elevation or an accepted equivalent, usually from acute coronary occlusion and requiring an immediate reperfusion pathway." },
      { name: "NSTEMI", desc: "MI without persistent ST elevation, diagnosed from acute troponin change plus evidence of ischemia; anatomy and degree of obstruction vary." }
    ],
    tests: "Obtain and interpret a 12-lead ECG promptly and measure serial high-sensitivity cardiac troponin. Troponin elevation indicates myocardial injury; MI additionally requires evidence of acute ischemia from symptoms, ECG, imaging or coronary findings."
  },
  {
    num: "6",
    title: "Urinary Tract Infection",
    subtitle: "UTI",
    intro: "An infection in any part of the urinary system causing a frequent, intense urge to urinate, dysuria (painful burning sensation), and sometimes cloudy/foul-smelling urine.",
    cause: "Pathogenic bacteria (usually E. coli originating from the GI tract) migrate up the urethra and multiply aggressively in the sterile urinary environment.",
    types: [
      { name: "Urethritis", desc: "Infection localized to the urethra." },
      { name: "Cystitis", desc: "Infection of the urinary bladder (most common, classic UTI presentation)." },
      { name: "Pyelonephritis", desc: "Infection ascending into the kidneys (severe; presents with flank pain, chills, and high fever)." }
    ],
    tests: "Urinalysis (dipstick/microscopy looking for nitrites and Leukocyte Esterase) and a Urine Culture (to identify the exact bacteria and its antibiotic sensitivities)."
  }
];

export default function SystemicDisordersCompendium() {
  return (
    <HandwrittenCanvas>
      <HandwrittenTitle badge={<>High-Yield<br/><NAccent>Pathology</NAccent></>}>
        Systemic & Endocrine Disorders
      </HandwrittenTitle>

      <div className="text-center mb-12">
        <NText className="text-xl max-w-2xl mx-auto leading-relaxed block">
          6 Core High-Yield Topics covering Cardiovascular, GI, Metabolic, and Renal pathologies. Optimized for quick viva and exam revision.
        </NText>
      </div>

      <div className="space-y-12">
        {SYSTEMIC_TOPICS.map((item) => (
          <div 
            key={item.num}
            className="p-6 md:p-8 border-2 border-[var(--theme-border)] bg-white/20 dark:bg-black/10 shadow-sm relative text-[var(--theme-text)]"
            style={{ borderRadius: "15px 225px 15px 255px/255px 15px 225px 15px" }}
          >
            {/* Header / Number */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <HandwrittenBox className="text-xl font-bold">
                  #{item.num}
                </HandwrittenBox>
                <h2 className="text-2xl md:text-3xl font-bold text-[var(--theme-text)]">
                  {item.title}
                </h2>
              </div>
              <span className="text-sm font-sans font-bold uppercase tracking-wider px-3 py-1 bg-[var(--theme-border)]/10 text-[var(--theme-text)] rounded-sm border border-[var(--theme-border)] opacity-80">
                {item.subtitle}
              </span>
            </div>

            {/* Introduction */}
            <div className="mb-4 text-xl">
              <span className="font-bold underline decoration-[var(--theme-border)] text-[var(--theme-text)] mr-2">
                Introduction:
              </span>
              <span className="text-[var(--theme-text)] leading-relaxed">
                {item.intro}
              </span>
            </div>

            {/* Cause */}
            <div className="mb-4 text-xl">
              <NAccent bold className="mr-2">
                Cause / Etiology:
              </NAccent>
              <NText>
                {item.cause}
              </NText>
            </div>

            {/* Types */}
            <div className="mb-4 text-xl">
              <span className="font-bold text-[var(--theme-text)] block mb-2 underline decoration-[var(--theme-border)]">
                Types / Classification:
              </span>
              <ul className="pl-6 space-y-1.5 list-disc list-inside marker:text-[var(--theme-accent)] text-[var(--theme-text)]">
                {item.types.map((t, idx) => (
                  <li key={idx}>
                    <NText bold>{t.name}: </NText>
                    <NText>{t.desc}</NText>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tests */}
            <div className="pt-4 border-t-2 border-dashed border-[var(--theme-border)] opacity-90 text-xl flex flex-wrap items-baseline gap-2">
              <NAccent bold>
                Diagnostic Tests:
              </NAccent>
              <NText className="font-medium">
                {item.tests}
              </NText>
            </div>
          </div>
        ))}
      </div>
    </HandwrittenCanvas>
  );
}
