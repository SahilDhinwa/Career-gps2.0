import type {
  SymptomFilter,
  SystemClusterId,
} from "../diagnosisDatabase";
import { ADDITIONAL_RESEARCH_PATTERNS } from "./additionalResearchPatterns";

export interface ConditionReference {
  id: string;
  sourceTitle: string;
  sourceUrl: string;
  locator: string;
  finding: string;
  safetyNote: string;
  status: "guideline_supported" | "authoritative_public_health";
  tradition: "modern_clinical";
}

export interface EvidenceBackedCondition {
  id: string;
  name: string;
  hindiName: string;
  cluster: Exclude<SystemClusterId, "all">;
  summary: string;
  commonSymptoms: string[];
  redFlags: string[];
  keywords: string[];
  matchingFilterIds: string[];
  requiredFilterIds?: string[];
  excludedFilterIds?: string[];
  requiresSymptom?: false;
  references: ConditionReference[];
}

const checked = "Source checked 5 Dec 2026";

export const EVIDENCE_BACKED_CONDITIONS: EvidenceBackedCondition[] = [
  {
    id: "evidence-plantar-fasciitis",
    name: "Plantar fasciitis",
    hindiName: "प्लांटर फैसिआइटिस",
    cluster: "joints",
    summary: "A pattern of pain under the inner heel, often most noticeable with the first steps after rest. Other causes of heel pain can overlap with this presentation.",
    commonSymptoms: ["Pain under the inner heel", "First-step pain after waking or resting"],
    redFlags: ["Severe heel pain after injury or inability to bear weight warrants urgent assessment."],
    keywords: ["plantar heel pain", "first-step pain", "plantar fasciitis"],
    matchingFilterIds: ["sym-medial-plantar-heel-pain", "upa-heel-pain-first-steps", "par-medial-calcaneal-tenderness"],
    references: [{
      id: "apta-heel-pain-2023",
      sourceTitle: "APTA and JOSPT — Heel Pain–Plantar Fasciitis: Revision 2023",
      sourceUrl: "https://doi.org/10.2519/jospt.2023.0303",
      locator: "Diagnosis and classification",
      finding: "The guideline describes plantar-medial heel pain with focal tenderness, commonly worse during the first steps after inactivity.",
      safetyNote: "Similar heel symptoms can have other causes. A pattern match cannot establish the diagnosis.",
      status: "guideline_supported",
      tradition: "modern_clinical",
    }],
  },
  {
    id: "evidence-posterior-canal-bppv",
    name: "Benign paroxysmal positional vertigo (posterior canal pattern)",
    hindiName: "सौम्य स्थितिजन्य चक्कर",
    cluster: "head",
    summary: "Brief spinning episodes linked to changes in head position can fit positional vertigo. Clinician-documented eye movements help distinguish the underlying cause.",
    commonSymptoms: ["Brief spinning episodes", "Spinning brought on by changing head position"],
    redFlags: ["Sudden vertigo with new neurological deficits or severe gait unsteadiness needs urgent assessment for stroke."],
    keywords: ["BPPV", "vertigo", "nystagmus", "inner ear"],
    matchingFilterIds: ["sym-brief-spinning-vertigo", "upa-vertigo-head-position", "par-positional-torsional-upbeating-nystagmus"],
    references: [{
      id: "aao-hns-bppv-2017",
      sourceTitle: "AAO-HNSF — Clinical Practice Guideline: Benign Paroxysmal Positional Vertigo",
      sourceUrl: "https://doi.org/10.1177/0194599816689667",
      locator: "Key action statement 1a, posterior canal BPPV",
      finding: "The guideline describes vertigo with characteristic torsional, upbeating nystagmus elicited on clinician-performed positional examination.",
      safetyNote: "A report of positional spinning alone does not establish the cause or exclude a central cause.",
      status: "guideline_supported",
      tradition: "modern_clinical",
    }],
  },
  {
    id: "evidence-allergic-rhinitis",
    name: "Allergic rhinitis",
    hindiName: "एलर्जिक राइनाइटिस",
    cluster: "respiratory",
    summary: "Itching, sneezing and watery nasal discharge can fit an allergic pattern, especially when episodes recur with a consistent exposure history.",
    commonSymptoms: ["Itchy nose and watery discharge", "Repeated sneezing", "Nasal congestion"],
    redFlags: ["Sudden difficulty breathing or throat or tongue swelling requires emergency assessment."],
    keywords: ["allergic rhinitis", "nasal allergy", "hay fever", "sneezing"],
    matchingFilterIds: ["sym-itchy-nose-clear-discharge", "sym-repeated-sneezing", "upa-nasal-symptoms-allergen-exposure"],
    references: [{
      id: "aao-hns-allergic-rhinitis-2015",
      sourceTitle: "AAO-HNSF — Clinical Practice Guideline: Allergic Rhinitis",
      sourceUrl: "https://doi.org/10.1177/0194599814561600",
      locator: "Key action statement 1, patient history and physical examination",
      finding: "The guideline describes exposure-linked symptoms and a compatible history and examination, including sneezing, itching, congestion or nasal discharge.",
      safetyNote: "The research pattern cannot distinguish allergic rhinitis from every other cause of nasal symptoms.",
      status: "guideline_supported",
      tradition: "modern_clinical",
    }],
  },
  {
    id: "evidence-rheumatoid-arthritis",
    name: "Rheumatoid arthritis",
    hindiName: "रूमेटॉइड आर्थराइटिस",
    cluster: "joints",
    summary:
      "A persistent inflammatory arthritis that commonly affects several joints. Suspected persistent synovitis needs timely clinical assessment and should not be excluded by normal inflammatory markers or negative serology alone.",
    commonSymptoms: [
      "Persistent swollen, tender joints",
      "Morning stiffness lasting longer than 30 minutes",
      "Often affects small joints on both sides",
      "Fatigue or reduced function",
    ],
    redFlags: [
      "A hot swollen joint with fever may be septic arthritis and needs urgent same-day assessment.",
    ],
    keywords: ["RA", "synovitis", "inflammatory arthritis", "small joints"],
    matchingFilterIds: [
      "sym-morning-stiffness",
      "sym-symmetric-swollen-joints",
    ],
    references: [
      {
        id: "nice-ng100-ra",
        sourceTitle: "NICE NG100 — Rheumatoid arthritis in adults",
        sourceUrl: "https://www.nice.org.uk/guidance/ng100/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.4",
        finding:
          "Persistent synovitis requires specialist assessment; investigations must not delay referral.",
        safetyNote: `${checked}. Symptoms and filters cannot confirm rheumatoid arthritis.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-osteoarthritis",
    name: "Osteoarthritis",
    hindiName: "ऑस्टियोआर्थराइटिस / जोड़ घिसाव",
    cluster: "joints",
    summary:
      "A common joint condition often presenting with activity-related pain. NICE supports clinical diagnosis in typical presentations in people aged 45 or older without prolonged morning stiffness.",
    commonSymptoms: [
      "Joint pain related to activity",
      "No morning stiffness or stiffness lasting 30 minutes or less",
      "Reduced movement or function",
      "Knee, hip or hand involvement is common",
    ],
    redFlags: [
      "Rapid swelling, marked warmth, trauma, fever or unexplained systemic symptoms need assessment for another cause.",
    ],
    keywords: ["OA", "degenerative joint", "knee pain", "hip pain"],
    matchingFilterIds: [
      "sym-crepitus-knee",
      "sym-activity-related-joint-pain",
    ],
    references: [
      {
        id: "nice-ng226-oa",
        sourceTitle: "NICE NG226 — Osteoarthritis in over 16s",
        sourceUrl: "https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.2",
        finding:
          "Typical osteoarthritis may be diagnosed clinically; atypical features should prompt assessment for alternatives.",
        safetyNote: `${checked}. Crepitus or response to massage alone is not diagnostic.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-gout",
    name: "Gout",
    hindiName: "गाउट / यूरिक एसिड गठिया",
    cluster: "joints",
    summary:
      "An inflammatory crystal arthritis that can cause rapid-onset severe pain, redness and swelling, often in the first big-toe joint. Serum urate must be interpreted with the clinical picture.",
    commonSymptoms: [
      "Rapid onset severe joint pain",
      "Redness, warmth and swelling",
      "Often affects the first big-toe joint",
      "Extreme tenderness",
    ],
    redFlags: [
      "A hot swollen joint may be septic arthritis; suspected infection requires immediate referral.",
    ],
    keywords: ["urate", "podagra", "big toe", "crystal arthritis"],
    matchingFilterIds: [
      "sym-great-toe-burning",
      "sym-hot-swollen-joint",
    ],
    references: [
      {
        id: "nice-ng219-gout",
        sourceTitle: "NICE NG219 — Gout: diagnosis and management",
        sourceUrl: "https://www.nice.org.uk/guidance/ng219/chapter/Recommendations",
        locator: "Recommendations 1.1.3–1.1.9",
        finding:
          "Assessment should consider septic arthritis; serum urate may need repeating after a flare and aspiration may be needed when uncertain.",
        safetyNote: `${checked}. A single urate result cannot independently confirm or exclude gout.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-sciatica",
    name: "Sciatica / lumbar radicular pain",
    hindiName: "सायटिका / कमर से पैर तक नस का दर्द",
    cluster: "joints",
    summary:
      "Pain and related neurological symptoms arising from irritation of a lumbar nerve root. Routine imaging is not recommended in non-specialist settings unless serious pathology is suspected or imaging would change management.",
    commonSymptoms: [
      "Pain radiating from the low back or buttock into a leg",
      "Tingling or numbness",
      "Pain may worsen with coughing, sneezing or movement",
      "Possible weakness in the affected leg",
    ],
    redFlags: [
      "New bladder or bowel dysfunction, saddle numbness or progressive weakness requires emergency assessment.",
    ],
    keywords: ["radiculopathy", "leg pain", "nerve pain", "low back pain"],
    matchingFilterIds: [
      "sym-radiating-leg-pain",
      "par-slr-positive",
      "sym-leg-numbness-weakness",
    ],
    references: [
      {
        id: "nice-ng59-sciatica",
        sourceTitle: "NICE NG59 — Low back pain and sciatica",
        sourceUrl: "https://www.nice.org.uk/guidance/ng59/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.6",
        finding:
          "Assessment should exclude serious pathology; routine non-specialist imaging is not recommended for uncomplicated presentations.",
        safetyNote: `${checked}. A straight-leg-raise result alone does not establish the cause.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-gerd-dyspepsia",
    name: "Gastro-oesophageal reflux disease (GORD/GERD) and dyspepsia",
    hindiName: "एसिड रिफ्लक्स / अपच",
    cluster: "gi",
    summary:
      "Reflux-like symptoms can include heartburn and acid regurgitation; dyspepsia can include recurrent upper-abdominal pain, bloating, nausea or vomiting. Alarm features need clinical review.",
    commonSymptoms: [
      "Heartburn or burning behind the breastbone",
      "Acid or bitter regurgitation",
      "Upper-abdominal discomfort or bloating",
      "Symptoms related to meals or lying down",
    ],
    redFlags: [
      "Difficulty swallowing, gastrointestinal bleeding, persistent vomiting, anaemia or unintentional weight loss need prompt assessment.",
    ],
    keywords: ["GERD", "GORD", "heartburn", "reflux", "dyspepsia"],
    matchingFilterIds: [
      "sym-sour-belching",
      "sym-heartburn-regurgitation",
      "upa-worse-after-meals-lying",
    ],
    references: [
      {
        id: "nice-cg184-gerd",
        sourceTitle: "NICE CG184 — GORD and dyspepsia in adults",
        sourceUrl: "https://www.nice.org.uk/guidance/cg184/chapter/Recommendations",
        locator: "Recommendations 1.2, 1.3 and 1.4",
        finding:
          "The guideline defines common reflux and dyspepsia presentations and describes when investigation or referral is appropriate.",
        safetyNote: `${checked}. Symptom relief from food, milk or antacids does not prove a diagnosis.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-ibs",
    name: "Irritable bowel syndrome (IBS)",
    hindiName: "इरिटेबल बाउल सिंड्रोम / संवेदनशील आंत",
    cluster: "gi",
    summary:
      "A disorder of gut–brain interaction characterised by recurring abdominal pain or discomfort with altered bowel habit after appropriate assessment for other causes.",
    commonSymptoms: [
      "Recurring abdominal pain or discomfort",
      "Change in stool frequency or form",
      "Bloating",
      "Symptoms may improve after passing stool",
    ],
    redFlags: [
      "Rectal bleeding, unexplained weight loss, anaemia, a mass, fever or new symptoms later in life require evaluation for another cause.",
    ],
    keywords: ["IBS", "bloating", "constipation", "diarrhoea", "bowel habit"],
    matchingFilterIds: [
      "sym-alternating-stool",
      "sym-abdominal-pain-bowel-change",
      "upa-relief-after-stool",
    ],
    references: [
      {
        id: "nice-cg61-ibs",
        sourceTitle: "NICE CG61 — Irritable bowel syndrome in adults",
        sourceUrl: "https://www.nice.org.uk/guidance/cg61/chapter/Recommendations",
        locator: "Diagnostic criteria and initial investigations",
        finding:
          "IBS assessment uses symptom patterns and appropriate tests to exclude inflammatory or other important causes.",
        safetyNote: `${checked}. IBS should not be self-diagnosed when alarm features are present.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-influenza",
    name: "Influenza (flu)",
    hindiName: "इन्फ्लुएंजा / फ्लू",
    cluster: "fever",
    summary:
      "A contagious respiratory viral illness that often begins abruptly. Symptoms overlap with other respiratory infections, so a symptom match cannot determine the virus.",
    commonSymptoms: [
      "Sudden fever or chills (fever may be absent)",
      "Cough or sore throat",
      "Muscle or body aches",
      "Headache and fatigue",
    ],
    redFlags: [
      "Difficulty breathing, chest pressure, confusion, seizures, severe weakness, dehydration, or improvement followed by worsening require urgent care.",
    ],
    keywords: ["flu", "influenza", "cough", "myalgia", "viral respiratory illness"],
    matchingFilterIds: [
      "sym-cough-coryza-aches",
      "sym-abrupt-fever-cough-aches",
    ],
    references: [
      {
        id: "cdc-influenza-symptoms",
        sourceTitle: "CDC — Signs and Symptoms of Flu",
        sourceUrl: "https://www.cdc.gov/flu/signs-symptoms/index.html",
        locator: "Symptoms and emergency warning signs",
        finding:
          "Influenza commonly begins suddenly with fever or chills, cough, sore throat, body aches, headache and fatigue, although not everyone has fever.",
        safetyNote: `${checked}. Testing and clinical context may be needed to distinguish flu from other infections.`,
        status: "authoritative_public_health",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-malaria",
    name: "Malaria",
    hindiName: "मलेरिया",
    cluster: "fever",
    summary:
      "A potentially life-threatening parasitic infection transmitted by mosquitoes. Fever, headache and chills are common but non-specific; suspected malaria requires prompt parasite-based testing.",
    commonSymptoms: [
      "Fever",
      "Chills or rigors",
      "Headache",
      "Possible fatigue, nausea or body aches",
    ],
    redFlags: [
      "Confusion, seizures, breathing difficulty, jaundice, dark urine or abnormal bleeding require emergency care.",
    ],
    keywords: ["malaria", "Plasmodium", "mosquito", "travel fever", "rigors"],
    matchingFilterIds: [
      "sym-periodic-chills",
      "sym-fever-chills-headache",
      "par-recent-mosquito-travel-exposure",
    ],
    references: [
      {
        id: "who-malaria-2025",
        sourceTitle: "WHO — Malaria fact sheet",
        sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/malaria",
        locator: "Symptoms; diagnosis and treatment",
        finding:
          "Malaria symptoms are non-specific. WHO recommends confirming suspected cases with microscopy or a rapid diagnostic test.",
        safetyNote: `${checked}. Falciparum malaria can worsen rapidly; do not delay testing or treatment.`,
        status: "authoritative_public_health",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-dengue",
    name: "Dengue",
    hindiName: "डेंगू",
    cluster: "fever",
    summary:
      "A mosquito-borne viral infection. Many infections are mild or asymptomatic, but warning signs of severe dengue can appear as the fever settles.",
    commonSymptoms: [
      "High fever",
      "Severe headache or pain behind the eyes",
      "Muscle and joint pain",
      "Nausea, vomiting or rash",
    ],
    redFlags: [
      "Severe abdominal pain, persistent vomiting, rapid breathing, bleeding, marked thirst, pale cold skin, weakness or restlessness require immediate care.",
    ],
    keywords: ["dengue", "break-bone fever", "retro-orbital pain", "rash", "mosquito"],
    matchingFilterIds: [
      "sym-high-fever-body-ache-rash",
      "sym-retro-orbital-pain",
      "par-recent-mosquito-travel-exposure",
    ],
    references: [
      {
        id: "who-dengue-2025",
        sourceTitle: "WHO — Dengue and severe dengue",
        sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue",
        locator: "Symptoms; severe dengue warning signs",
        finding:
          "WHO lists fever, headache, body aches, nausea and rash as common symptoms and identifies urgent warning signs that may occur after fever falls.",
        safetyNote: `${checked}. Avoid self-treatment with aspirin or ibuprofen when dengue is suspected because of bleeding risk.`,
        status: "authoritative_public_health",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-asthma",
    name: "Asthma",
    hindiName: "अस्थमा / दमा",
    cluster: "respiratory",
    summary:
      "A variable airway condition that can cause episodes of wheeze, breathlessness, chest tightness and cough. Diagnosis should use clinical history plus appropriate objective testing rather than symptoms alone.",
    commonSymptoms: [
      "Wheeze",
      "Shortness of breath",
      "Chest tightness",
      "Cough that varies over time or wakes the person at night",
    ],
    redFlags: [
      "Severe breathlessness, inability to speak full sentences, blue lips, exhaustion or poor response to reliever treatment requires emergency care.",
    ],
    keywords: ["asthma", "wheeze", "airway", "nocturnal cough", "breathlessness"],
    matchingFilterIds: [
      "sym-wheeze-breathlessness",
      "sym-night-cough-chest-tightness",
      "upa-trigger-exercise-allergen",
    ],
    references: [
      {
        id: "nice-ng245-asthma",
        sourceTitle: "BTS/NICE/SIGN NG245 — Asthma",
        sourceUrl: "https://www.nice.org.uk/guidance/ng245/chapter/Recommendations",
        locator: "Diagnosis, monitoring and chronic asthma management",
        finding:
          "The guideline supports structured clinical assessment and objective testing for suspected asthma, with ongoing monitoring and personalised action planning.",
        safetyNote: `${checked}. Breathlessness can have many causes; filters cannot diagnose asthma.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-migraine",
    name: "Migraine",
    hindiName: "माइग्रेन / आधे सिर का दर्द",
    cluster: "head",
    summary:
      "A recurrent primary headache disorder. Typical attacks may be pulsating, moderate to severe, aggravated by activity and associated with nausea or sensitivity to light and sound.",
    commonSymptoms: [
      "Pulsating or throbbing headache",
      "Nausea or vomiting",
      "Sensitivity to light or sound",
      "Pain aggravated by routine activity",
    ],
    redFlags: [
      "Sudden thunderclap headache, new neurological deficit, fever with neck stiffness, head injury, pregnancy-related onset or a major change in pattern needs urgent assessment.",
    ],
    keywords: ["migraine", "aura", "photophobia", "throbbing headache", "nausea"],
    matchingFilterIds: [
      "sym-throbbing-headache",
      "sym-nausea-light-sensitivity",
      "upa-worse-routine-activity",
    ],
    references: [
      {
        id: "nice-cg150-migraine",
        sourceTitle: "NICE CG150 — Headaches in over 12s",
        sourceUrl: "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations",
        locator: "Headache features and migraine diagnosis",
        finding:
          "The guideline describes characteristic migraine features and warning signs that need further investigation or referral.",
        safetyNote: `${checked}. New, sudden or atypical headache should not be classified using this filter alone.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-psoriasis",
    name: "Psoriasis",
    hindiName: "सोरायसिस / छाल रोग",
    cluster: "skin",
    summary:
      "A chronic immune-mediated inflammatory skin condition. Assessment should include severity, affected body area, nails, impact on wellbeing, possible psoriatic arthritis and comorbidities.",
    commonSymptoms: [
      "Well-defined raised scaly plaques",
      "Scalp, elbows, knees or other sites may be affected",
      "Itch, soreness or cracking",
      "Nail pitting or other nail changes",
    ],
    redFlags: [
      "Widespread redness, pustules, fever or systemic illness requires same-day specialist assessment.",
    ],
    keywords: ["psoriasis", "plaques", "scales", "nail pitting", "scalp"],
    matchingFilterIds: [
      "sym-scaly-plaques",
      "sym-nail-pitting",
      "sym-itchy-inflamed-skin",
    ],
    references: [
      {
        id: "nice-cg153-psoriasis",
        sourceTitle: "NICE CG153 — Psoriasis: assessment and management",
        sourceUrl: "https://www.nice.org.uk/guidance/cg153/chapter/Recommendations",
        locator: "Recommendations 1.2.1.1–1.2.1.12",
        finding:
          "Assessment includes severity, body surface area, nails, difficult sites, systemic upset, wellbeing and possible psoriatic arthritis.",
        safetyNote: `${checked}. A visual description alone cannot confirm psoriasis or exclude infection.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-lower-uti",
    name: "Lower urinary tract infection (lower UTI)",
    hindiName: "मूत्र मार्ग संक्रमण",
    cluster: "urinary",
    summary:
      "A usually bacterial infection affecting the bladder or lower urinary tract. Symptoms and the need for urine testing or treatment depend on age, sex, pregnancy, recurrence and risk of complications.",
    commonSymptoms: [
      "Burning or pain when passing urine",
      "Passing urine more often or urgently",
      "Lower abdominal discomfort",
      "Cloudy or blood-stained urine may occur",
    ],
    redFlags: [
      "Fever, flank pain, vomiting, pregnancy, male UTI, severe illness or symptoms of sepsis require prompt clinical assessment.",
    ],
    keywords: ["UTI", "cystitis", "dysuria", "urinary frequency", "urinary urgency"],
    matchingFilterIds: [
      "sym-dysuria-frequency",
      "sym-lower-abdominal-urinary-pain",
    ],
    requiredFilterIds: ["sym-dysuria-frequency"],
    excludedFilterIds: ["sym-flank-pain-fever", "par-cva-tenderness"],
    references: [
      {
        id: "nice-ng109-uti",
        sourceTitle: "NICE NG109 — Lower UTI: antimicrobial prescribing",
        sourceUrl: "https://www.nice.org.uk/guidance/ng109/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.17",
        finding:
          "Management depends on symptom severity and complication risk; worsening or non-improving symptoms require reassessment for pyelonephritis or serious illness.",
        safetyNote: `${checked}. Antibiotic choice requires clinical assessment and local resistance guidance.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-hypertension",
    name: "Hypertension (high blood pressure)",
    hindiName: "उच्च रक्तचाप",
    cluster: "cardiometabolic",
    summary:
      "Persistently raised blood pressure is commonly asymptomatic. Diagnosis requires correctly performed repeated measurements, usually confirmed with ambulatory or home monitoring.",
    commonSymptoms: [
      "Often no symptoms",
      "Detected through blood-pressure measurement",
      "Symptoms such as headache are non-specific",
    ],
    redFlags: [
      "Blood pressure at or above 180/120 mmHg with chest pain, confusion, heart-failure signs, acute kidney injury or retinal changes needs same-day specialist assessment.",
    ],
    keywords: ["hypertension", "high BP", "blood pressure", "ABPM", "HBPM"],
    matchingFilterIds: ["par-repeated-high-blood-pressure", "par-raised-abpm-or-hbpm"],
    requiredFilterIds: ["par-repeated-high-blood-pressure", "par-raised-abpm-or-hbpm"],
    requiresSymptom: false,
    references: [
      {
        id: "nice-ng136-hypertension",
        sourceTitle: "NICE NG136 — Hypertension in adults",
        sourceUrl: "https://www.nice.org.uk/guidance/ng136/chapter/Recommendations",
        locator: "Recommendations 1.2.1–1.2.8 and 1.5.2",
        finding:
          "Raised clinic readings should be repeated and, below the severe range, usually confirmed with ambulatory or home monitoring.",
        safetyNote: `${checked}. Symptoms cannot confirm hypertension; use validated measurement and clinical assessment.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-community-acquired-pneumonia",
    name: "Community-acquired pneumonia",
    hindiName: "समुदाय से प्राप्त निमोनिया",
    cluster: "respiratory",
    summary:
      "An acute lower respiratory infection in which a new cough is commonly accompanied by fever, sputum, breathlessness or chest discomfort. Severity and alternative causes still require clinical assessment.",
    commonSymptoms: [
      "New cough",
      "Fever or sputum production",
      "Breathlessness or chest discomfort",
      "Focal chest signs may be present",
    ],
    redFlags: [
      "Confusion, respiratory rate at least 30/min, systolic pressure below 90 mmHg, low oxygen saturation or rapid deterioration requires urgent escalation.",
    ],
    keywords: ["pneumonia", "chest infection", "new cough", "fever", "breathlessness"],
    matchingFilterIds: [
      "sym-new-cough-fever-breathlessness",
      "par-focal-chest-signs-low-oxygen",
    ],
    references: [
      {
        id: "nice-ng250-pneumonia",
        sourceTitle: "NICE NG250 — Pneumonia: diagnosis and management",
        sourceUrl: "https://www.nice.org.uk/guidance/ng250/chapter/Recommendations",
        locator: "Definitions; recommendations 1.2.1–1.2.2",
        finding:
          "NICE describes lower respiratory infection as acute cough with another lower respiratory symptom and uses clinical judgement plus CRB65 for adult severity assessment.",
        safetyNote: `${checked}. The candidate does not replace chest examination, imaging when indicated, severity assessment or sepsis pathways.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-renal-ureteric-stone",
    name: "Renal or ureteric stone",
    hindiName: "गुर्दे या मूत्रवाहिनी की पथरी",
    cluster: "urinary",
    summary:
      "A stone can cause sudden severe colicky flank pain that may radiate toward the groin, sometimes with blood in the urine. Imaging is needed to establish the diagnosis and location.",
    commonSymptoms: [
      "Sudden severe flank pain",
      "Pain may move toward the groin",
      "Nausea or vomiting may occur",
      "Visible or dipstick blood in urine may occur",
    ],
    redFlags: [
      "Fever or sepsis features with suspected obstruction, a solitary kidney, pregnancy, uncontrolled pain or reduced urine output requires urgent assessment.",
    ],
    keywords: ["renal colic", "kidney stone", "ureteric stone", "flank pain", "haematuria"],
    matchingFilterIds: [
      "sym-colicky-flank-to-groin-pain",
      "par-visible-or-dipstick-haematuria",
    ],
    references: [
      {
        id: "nice-ng118-stones",
        sourceTitle: "NICE NG118 — Renal and ureteric stones",
        sourceUrl: "https://www.nice.org.uk/guidance/ng118/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.3",
        finding:
          "Adults with suspected renal colic should receive urgent low-dose non-contrast CT; ultrasound is used instead during pregnancy and first line in children.",
        safetyNote: `${checked}. Symptoms cannot establish stone size, obstruction or an alternative abdominal emergency.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-tension-type-headache",
    name: "Tension-type headache",
    hindiName: "तनाव-प्रकार का सिरदर्द",
    cluster: "head",
    summary:
      "A primary headache pattern that is usually bilateral, pressing or tightening, mild to moderate and not worsened by routine physical activity.",
    commonSymptoms: [
      "Bilateral head, face or neck pain",
      "Pressing or tightening rather than pulsating quality",
      "Mild or moderate intensity",
      "Not worsened by routine activity",
    ],
    redFlags: [
      "Sudden thunderclap onset, new neurological deficit, impaired consciousness, fever with meningism, recent head injury or a major change in pattern needs urgent assessment.",
    ],
    keywords: ["tension headache", "bilateral headache", "pressing", "tightening"],
    matchingFilterIds: [
      "sym-bilateral-pressing-headache",
      "upa-not-worse-routine-activity",
    ],
    references: [
      {
        id: "nice-cg150-tension-headache",
        sourceTitle: "NICE CG150 — Headaches in over 12s",
        sourceUrl: "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations",
        locator: "Recommendation 1.2.1 and table 1",
        finding:
          "NICE distinguishes tension-type headache by bilateral pressing or tightening pain, mild-to-moderate intensity and no worsening with routine activity.",
        safetyNote: `${checked}. Secondary headache red flags must be assessed before accepting a primary headache pattern.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-primary-hypothyroidism",
    name: "Primary hypothyroidism",
    hindiName: "प्राथमिक हाइपोथायरॉइडिज्म",
    cluster: "cardiometabolic",
    summary:
      "Thyroid underactivity can cause varied, non-specific symptoms. A pattern may prompt testing, but biochemical thyroid-function results and clinical context are required.",
    commonSymptoms: [
      "Fatigue or slowed activity",
      "Cold intolerance",
      "Constipation",
      "Dry skin or weight change may occur",
    ],
    redFlags: [
      "Marked hypothermia, altered consciousness, severe bradycardia or cardiorespiratory instability requires emergency assessment.",
    ],
    keywords: ["hypothyroidism", "underactive thyroid", "TSH", "free T4", "cold intolerance"],
    matchingFilterIds: [
      "sym-fatigue-cold-intolerance-constipation",
      "par-raised-tsh-low-ft4",
    ],
    references: [
      {
        id: "nice-ng145-hypothyroidism",
        sourceTitle: "NICE NG145 — Thyroid disease: assessment and management",
        sourceUrl: "https://www.nice.org.uk/guidance/ng145/chapter/Recommendations",
        locator: "Recommendations 1.2.1 and 1.2.8–1.2.11",
        finding:
          "NICE cautions that one symptom alone is not indicative and recommends TSH with reflex free T4 testing for suspected primary thyroid dysfunction in adults.",
        safetyNote: `${checked}. Symptoms alone are non-specific; interpret laboratory results with age, pregnancy, medicines, illness and pituitary risk.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-acute-appendicitis",
    name: "Suspected acute appendicitis",
    hindiName: "संदिग्ध तीव्र अपेंडिसाइटिस",
    cluster: "gi",
    summary:
      "Appendicitis often begins with central abdominal pain that migrates to the right lower abdomen and worsens. Presentation can be atypical, so this pattern requires urgent independent surgical assessment rather than confirmation by symptoms alone.",
    commonSymptoms: [
      "Pain beginning around the navel and moving to the right lower abdomen",
      "Pain worsened by movement, coughing or pressure",
      "Nausea, vomiting or reduced appetite",
      "Fever may occur",
    ],
    redFlags: [
      "Severe or spreading abdominal pain, rigidity, sepsis features, pregnancy or an acutely unwell patient requires urgent hospital assessment.",
    ],
    keywords: ["appendicitis", "right iliac fossa", "RLQ pain", "migrating abdominal pain"],
    matchingFilterIds: [
      "sym-migrating-right-lower-abdominal-pain",
      "par-right-lower-quadrant-tenderness",
    ],
    references: [
      {
        id: "nhs-appendicitis",
        sourceTitle: "NHS — Appendicitis",
        sourceUrl: "https://www.nhs.uk/conditions/appendicitis/",
        locator: "Symptoms and diagnosis sections",
        finding:
          "The NHS describes central pain migrating to the right lower abdomen and explains that examination, blood or urine tests and imaging may be required because no single test always identifies appendicitis.",
        safetyNote: `${checked}. This pattern is an urgent referral prompt, not a definitive diagnosis.`,
        status: "authoritative_public_health",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-coeliac-disease",
    name: "Suspected coeliac disease",
    hindiName: "संदिग्ध सीलिएक रोग",
    cluster: "gi",
    summary:
      "Coeliac disease can present with persistent gastrointestinal symptoms, weight loss, fatigue or unexplained anaemia. Serology is an initial investigation; positive results in young people and adults normally require specialist assessment and biopsy confirmation.",
    commonSymptoms: [
      "Persistent diarrhoea, abdominal pain or bloating",
      "Unexplained weight loss or faltering growth",
      "Fatigue or unexplained iron-deficiency anaemia",
      "Symptoms may be broad or intermittent",
    ],
    redFlags: [
      "Severe dehydration, gastrointestinal bleeding, marked weight loss or acute abdominal deterioration requires urgent assessment for alternative or complicated disease.",
    ],
    keywords: ["coeliac", "celiac", "gluten", "tTG", "malabsorption"],
    matchingFilterIds: [
      "sym-chronic-diarrhoea-bloating-weight-loss",
      "par-positive-coeliac-serology",
    ],
    references: [
      {
        id: "nice-ng20-coeliac",
        sourceTitle: "NICE NG20 — Coeliac disease",
        sourceUrl: "https://www.nice.org.uk/guidance/ng20/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.3.3",
        finding:
          "NICE recommends total IgA and IgA tissue transglutaminase as first-choice serology and specialist referral for positive results in young people and adults.",
        safetyNote: `${checked}. Do not advise a gluten-free diet before diagnostic testing because reduced gluten intake can affect results.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-copd",
    name: "Suspected chronic obstructive pulmonary disease (COPD)",
    hindiName: "संदिग्ध क्रॉनिक ऑब्सट्रक्टिव पल्मोनरी डिजीज",
    cluster: "respiratory",
    summary:
      "COPD should be considered in an adult with persistent breathlessness or cough and a relevant inhalation exposure. Symptoms and exposure support suspicion, while quality-assured post-bronchodilator spirometry is required to confirm persistent airflow obstruction.",
    commonSymptoms: [
      "Exertional breathlessness",
      "Chronic cough or regular sputum production",
      "Wheeze or frequent winter bronchitis",
      "Smoking, biomass-smoke or occupational exposure history",
    ],
    redFlags: [
      "Severe breathlessness, cyanosis, confusion, chest pain, haemoptysis or low oxygen saturation requires urgent assessment.",
    ],
    keywords: ["COPD", "chronic bronchitis", "emphysema", "spirometry", "smoking"],
    matchingFilterIds: [
      "sym-chronic-productive-cough-exertional-dyspnoea",
      "par-smoking-biomass-exposure",
      "par-post-bronchodilator-obstruction",
    ],
    references: [
      {
        id: "nice-ng115-copd",
        sourceTitle: "NICE NG115 — COPD in over 16s",
        sourceUrl: "https://www.nice.org.uk/guidance/ng115/chapter/recommendations",
        locator: "Recommendations 1.1.1–1.1.16",
        finding:
          "NICE recommends considering COPD in people over 35 with a risk factor and typical symptoms, and measuring post-bronchodilator spirometry to confirm the diagnosis.",
        safetyNote: `${checked}. Symptoms or exposure without spirometry do not confirm COPD, and alternative cardiopulmonary causes must be considered.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-cluster-headache",
    name: "Cluster headache",
    hindiName: "क्लस्टर सिरदर्द",
    cluster: "head",
    summary:
      "Cluster headache causes severe or very severe unilateral pain around the eye or temple, commonly with same-side autonomic symptoms and restlessness. A first bout warrants specialist discussion about neuroimaging.",
    commonSymptoms: [
      "Severe one-sided orbital, supraorbital or temporal pain",
      "Same-side tearing, eye redness or nasal congestion",
      "Restlessness or agitation during attacks",
      "Attacks occur in bouts with pain-free intervals",
    ],
    redFlags: [
      "A first or sudden maximal headache, neurological deficit, fever, painful red eye or change in consciousness requires urgent investigation for another cause.",
    ],
    keywords: ["cluster headache", "unilateral orbital pain", "tearing", "autonomic headache"],
    matchingFilterIds: [
      "sym-severe-unilateral-orbital-headache",
      "sym-ipsilateral-tearing-nasal-restlessness",
    ],
    references: [
      {
        id: "nice-cg150-cluster",
        sourceTitle: "NICE CG150 — Headaches in over 12s",
        sourceUrl: "https://www.nice.org.uk/guidance/cg150/chapter/recommendations",
        locator: "Recommendation 1.2.1 and table 1; recommendation 1.3.34",
        finding:
          "NICE distinguishes cluster headache through severe unilateral orbital or temporal pain with ipsilateral autonomic features or restlessness, and advises discussion of imaging for a first bout.",
        safetyNote: `${checked}. Red-flag headache features override this pattern and require urgent assessment.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-acute-sinusitis",
    name: "Acute sinusitis pattern",
    hindiName: "तीव्र साइनुसाइटिस पैटर्न",
    cluster: "head",
    summary:
      "Acute sinusitis can produce nasal blockage or discharge with facial pain or pressure. Persistence beyond about 10 days, purulent discharge, severe unilateral pain or deterioration after initial improvement makes a bacterial cause more likely but does not establish it.",
    commonSymptoms: [
      "Nasal blockage or discharge",
      "Facial pain, pressure or dental-area pain",
      "Reduced smell or fever may occur",
      "Symptoms often follow an upper respiratory infection",
    ],
    redFlags: [
      "Periorbital swelling, displaced eye, double vision, reduced visual acuity, severe frontal headache, meningism or focal neurological signs requires hospital referral.",
    ],
    keywords: ["sinusitis", "facial pressure", "purulent nasal discharge", "nasal obstruction"],
    matchingFilterIds: [
      "sym-facial-pain-purulent-nasal-discharge",
      "upa-persistent-ten-days-double-worsening",
    ],
    references: [
      {
        id: "nice-ng79-sinusitis",
        sourceTitle: "NICE NG79 — Acute sinusitis",
        sourceUrl: "https://www.nice.org.uk/guidance/ng79/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.9 and symptoms-and-signs evidence discussion",
        finding:
          "NICE describes the usual 2-to-3-week course and recommends reassessment for marked worsening; bacterial features are more likely when several characteristic findings coexist.",
        safetyNote: `${checked}. The engine does not determine whether antibiotics are indicated.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-cellulitis-erysipelas",
    name: "Suspected cellulitis or erysipelas",
    hindiName: "संदिग्ध सेल्युलाइटिस या एरिसिपेलस",
    cluster: "skin",
    summary:
      "Cellulitis and erysipelas are bacterial skin infections that typically cause a painful, warm, red and swollen area. Other inflammatory and vascular causes of redness must be excluded, including on darker skin where erythema can be less visible.",
    commonSymptoms: [
      "Painful, warm and swollen skin",
      "Expanding redness or colour change",
      "Usually affects one side",
      "Fever or systemic symptoms may occur",
    ],
    redFlags: [
      "Rapid progression, severe pain out of proportion, sepsis, immunosuppression, eye or nose involvement, or suspected necrotising infection requires urgent hospital assessment.",
    ],
    keywords: ["cellulitis", "erysipelas", "skin infection", "red hot swollen skin"],
    matchingFilterIds: [
      "sym-painful-red-hot-expanding-skin",
      "par-unilateral-skin-swelling-fever",
    ],
    references: [
      {
        id: "nice-ng141-cellulitis",
        sourceTitle: "NICE NG141 — Cellulitis and erysipelas",
        sourceUrl: "https://www.nice.org.uk/guidance/ng141/chapter/Recommendations",
        locator: "Recommendations 1.1.1–1.1.8",
        finding:
          "NICE advises excluding non-infectious causes of skin redness and assessing severity, infection site, exposure risks and underlying conditions.",
        safetyNote: `${checked}. Colour change can be subtle on darker skin and remote symptom selection cannot exclude deep or necrotising infection.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-acute-pyelonephritis",
    name: "Suspected acute pyelonephritis",
    hindiName: "संदिग्ध तीव्र पायलोनेफ्राइटिस",
    cluster: "urinary",
    summary:
      "Upper urinary tract infection should be considered when urinary symptoms occur with fever, flank pain or costovertebral-angle tenderness. Urine culture and clinical severity help guide confirmation and management.",
    commonSymptoms: [
      "Fever or rigors",
      "Flank or back pain",
      "Burning, frequency or urgency of urination",
      "Nausea or vomiting may occur",
    ],
    redFlags: [
      "Sepsis features, pregnancy, obstruction, significant dehydration, inability to take fluids, diabetes or immunosuppression requires urgent referral or specialist advice.",
    ],
    keywords: ["pyelonephritis", "kidney infection", "flank pain", "CVA tenderness", "UTI"],
    matchingFilterIds: [
      "sym-flank-pain-fever",
      "sym-dysuria-frequency",
      "par-cva-tenderness",
    ],
    references: [
      {
        id: "nice-ng111-pyelonephritis",
        sourceTitle: "NICE NG111 — Acute pyelonephritis",
        sourceUrl: "https://www.nice.org.uk/guidance/ng111/chapter/recommendations",
        locator: "Recommendations 1.1.1–1.1.11",
        finding:
          "NICE recommends urine culture and susceptibility testing and hospital referral when symptoms or signs suggest a more serious illness such as sepsis.",
        safetyNote: `${checked}. Lower UTI and renal stones can overlap; severity and obstruction risk must be assessed independently.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-type-2-diabetes",
    name: "Possible type 2 diabetes mellitus",
    hindiName: "संभावित टाइप 2 मधुमेह",
    cluster: "cardiometabolic",
    summary:
      "Type 2 diabetes may be asymptomatic or present with polyuria, thirst, fatigue, recurrent infection or weight loss. Diagnosis depends on appropriately interpreted laboratory glucose or HbA1c results, with repeat confirmation when required.",
    commonSymptoms: [
      "Frequent urination and excessive thirst",
      "Fatigue or blurred vision",
      "Unexplained weight loss",
      "Recurrent skin or genital infections",
    ],
    redFlags: [
      "Vomiting, abdominal pain, deep breathing, dehydration, drowsiness or very high glucose may indicate a hyperglycaemic emergency and needs immediate assessment.",
    ],
    keywords: ["type 2 diabetes", "hyperglycaemia", "HbA1c", "polyuria", "polydipsia"],
    matchingFilterIds: [
      "sym-polyuria-polydipsia-weight-loss",
      "par-diabetes-range-hba1c-glucose",
    ],
    references: [
      {
        id: "nice-ph38-type2-diagnosis",
        sourceTitle: "NICE PH38 — Type 2 diabetes risk identification",
        sourceUrl: "https://www.nice.org.uk/guidance/ph38/chapter/Recommendations",
        locator: "Recommendations on blood testing and possible type 2 diabetes",
        finding:
          "NICE identifies fasting plasma glucose of at least 7.0 mmol/L or HbA1c of at least 48 mmol/mol (6.5%) as possible type 2 diabetes and describes confirmation when the person has no symptoms.",
        safetyNote: `${checked}. Pregnancy, acute illness, haemoglobin disorders and other factors can change the appropriate test or interpretation.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  {
    id: "evidence-chronic-heart-failure",
    name: "Suspected chronic heart failure",
    hindiName: "संदिग्ध दीर्घकालिक हृदय विफलता",
    cluster: "cardiometabolic",
    summary:
      "Heart failure may present with exertional breathlessness, orthopnoea, fatigue and peripheral oedema. History and examination raise suspicion; NT-proBNP guides referral and specialist clinical assessment with echocardiography is required for confirmation.",
    commonSymptoms: [
      "Breathlessness on exertion",
      "Breathlessness when lying flat or waking at night",
      "Ankle or leg swelling",
      "Fatigue and reduced exercise tolerance",
    ],
    redFlags: [
      "Acute breathlessness at rest, chest pain, syncope, confusion, cyanosis or haemodynamic instability requires emergency assessment.",
    ],
    keywords: ["heart failure", "orthopnoea", "oedema", "NT-proBNP", "dyspnoea"],
    matchingFilterIds: [
      "sym-exertional-breathlessness-orthopnoea-oedema",
      "par-raised-ntprobnp",
    ],
    references: [
      {
        id: "nice-ng106-heart-failure",
        sourceTitle: "NICE NG106 — Chronic heart failure in adults",
        sourceUrl: "https://www.nice.org.uk/guidance/ng106/chapter/recommendations",
        locator: "Recommendations 1.2.1–1.2.13",
        finding:
          "NICE recommends clinical assessment and NT-proBNP measurement for suspected heart failure, followed by referral and echocardiography according to the result.",
        safetyNote: `${checked}. NT-proBNP is not diagnostic by itself and can be influenced by several cardiac and non-cardiac conditions.`,
        status: "guideline_supported",
        tradition: "modern_clinical",
      },
    ],
  },
  ...ADDITIONAL_RESEARCH_PATTERNS,
];

export function validateEvidenceBackedConditions(
  filters: SymptomFilter[]
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const filterById = new Map(filters.map((filter) => [filter.id, filter]));

  for (const condition of EVIDENCE_BACKED_CONDITIONS) {
    if (ids.has(condition.id)) {
      errors.push(`${condition.id}: duplicate condition ID`);
    }
    ids.add(condition.id);

    if (condition.commonSymptoms.length < 2) {
      errors.push(`${condition.id}: add at least two common symptoms`);
    }
    if (condition.redFlags.length === 0) {
      errors.push(`${condition.id}: missing red-flag guidance`);
    }
    if (condition.references.length === 0) {
      errors.push(`${condition.id}: missing evidence source`);
    }

    const { matchingFilterIds, requiredFilterIds = [], excludedFilterIds = [] } = condition;
    const validMatchBasis = condition.requiresSymptom === false
      ? new Set(requiredFilterIds).size >= 2 && requiredFilterIds.every((id) => filterById.get(id)?.category === "pariksha")
      : matchingFilterIds.some((id) => filterById.get(id)?.category === "symptom");
    if (matchingFilterIds.length < 2 || new Set(matchingFilterIds).size !== matchingFilterIds.length || !validMatchBasis) {
      errors.push(`${condition.id}: matching requires distinct findings with a symptom or documented measurement criteria`);
    }
    for (const filterId of [...matchingFilterIds, ...excludedFilterIds]) {
      const filter = filterById.get(filterId);
      if (!filter || (filter.cluster !== condition.cluster && filter.cluster !== "all")) {
        errors.push(`${condition.id}: unknown or incompatible filter ${filterId}`);
      }
    }
    if (requiredFilterIds.some((id) => !matchingFilterIds.includes(id)) ||
      excludedFilterIds.some((id) => matchingFilterIds.includes(id))) {
      errors.push(`${condition.id}: required findings must be matched and exclusions must be separate`);
    }

    for (const reference of condition.references) {
      if (!reference.sourceUrl.startsWith("https://")) {
        errors.push(`${condition.id}: source URL must use HTTPS`);
      }
      if (!reference.locator.trim() || !reference.finding.trim()) {
        errors.push(`${condition.id}: incomplete evidence reference`);
      }
    }
  }

  return errors;
}
