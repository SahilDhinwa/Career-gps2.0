type Topic = "sleep" | "sensory" | "digestion" | "movement";
export type BioSimulatorMode = "modern" | "ayurvedic";
type DemoMeters = readonly [agni: number, vagal: number, ojas: number, microbiome: number];

type Reference = { label: string; href: string };

type Perspective = {
  title: string;
  subtitle: string;
  explanation: string;
  takeaway: string;
  references: readonly Reference[];
};

type OrganSystem = {
  id: string;
  name: string;
  sanskrit: string;
  timeWindow: string;
  cx: number;
  cy: number;
  topics: readonly Topic[];
  demo: { time: string } & Record<BioSimulatorMode, DemoMeters>;
  modern: Perspective;
  ayurvedic: Perspective & { verse?: string };
};

const dinacharya = "https://www.vedicsamhita.in/ayurveda/ahrdaya/1/2";
const circadian = { label: "NIH · Circadian rhythms", href: "https://nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms" };
const screenLight = { label: "Evening screen light study", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4313820/" };

export const BIO_TOPICS: readonly { id: Topic; label: string }[] = [
  { id: "digestion", label: "Digestion and Agni" },
  { id: "sleep", label: "Sleep and alertness" },
  { id: "movement", label: "Movement and exercise" },
  { id: "sensory", label: "Nose, mouth and eyes" },
];

export const DEMO_METER_LABELS = [
  "Metabolic Fire (Jatharagni)",
  "Vagal & Nervous Calm (Prana)",
  "Cellular Immunity (Ojas)",
  "Mucosal & Gut Microbiome",
] as const;

export const BIO_SYSTEMS: readonly OrganSystem[] = [
  {
    id: "pineal",
    name: "Master Circadian Clock",
    sanskrit: "Brahma Muhurta",
    timeWindow: "Early morning",
    cx: 150,
    cy: 48,
    topics: ["sleep"],
    demo: { time: "04:30 AM – 06:00 AM", modern: [45, 25, 40, 55], ayurvedic: [88, 95, 92, 85] },
    modern: {
      title: "Snoozing the alarm and checking your phone",
      subtitle: "The body clock, wake time and light exposure",
      explanation: "The master clock is the suprachiasmatic nucleus in the hypothalamus. It receives light signals from the eyes and helps regulate melatonin production by the pineal gland. The effect of light depends on its timing and intensity. A study of bright screens before bedtime tells us about evening exposure specifically.",
      takeaway: "Light is a timing cue for the body clock.",
      references: [circadian, screenLight],
    },
    ayurvedic: {
      title: "Waking during Brahma Muhurta and noticing daylight",
      subtitle: "A classical pre-dawn routine",
      explanation: "The Ashtanga Hridaya opens its daily-routine chapter by describing pre-dawn rising for a healthy person. Modern circadian research helps explain how light affects the sleep-wake cycle. A fixed wake-up time or memory benefit cannot be inferred from the classical verse.",
      takeaway: "Brahma Muhurta describes a pre-dawn period.",
      verse: "ब्राह्मे मुहूर्त उत्तिष्ठेत् स्वस्थो रक्षार्थम् आयुषः",
      references: [{ label: "Ashtanga Hridaya · Sutrasthana 2.1", href: dinacharya }, circadian],
    },
  },
  {
    id: "nasal",
    name: "Nasal and Oral Care",
    sanskrit: "Nasya and oil pulling",
    timeWindow: "Morning hygiene",
    cx: 150,
    cy: 72,
    topics: ["sensory"],
    demo: { time: "06:00 AM", modern: [55, 35, 45, 20], ayurvedic: [85, 92, 90, 98] },
    modern: {
      title: "Dry air, dust and mouthrinse",
      subtitle: "Nasal irritation and oral hygiene are separate questions",
      explanation: "Dry air and air pollution can trigger nasal irritation and congestion in some people. Mouthrinse ingredients and their intended uses vary. Therapeutic rinses may complement brushing and cleaning between the teeth.",
      takeaway: "The nose and mouth have different care needs.",
      references: [
        { label: "MedlinePlus · Nasal irritants", href: "https://medlineplus.gov/ency/article/001648.htm" },
        { label: "ADA · Mouthrinse", href: "https://www.ada.org/resources/ada-library/oral-health-topics/mouthrinse-mouthwash" },
      ],
    },
    ayurvedic: {
      title: "Nasya with Anu Taila and sesame oil pulling",
      subtitle: "Two traditional practices studied here without dosing instructions",
      explanation: "Nasya is the classical administration of preparations through the nose. The traditional description of the nose as a doorway to the head does not establish brain protection from nasal oils. The American Dental Association finds insufficient reliable evidence for oil pulling as dental hygiene. Lung injury after inhaling oil has been reported.",
      takeaway: "Nasya and oil pulling are distinct practices.",
      verse: "नासा हि शिरसो द्वारम्",
      references: [
        { label: "Ashtanga Hridaya · Sutrasthana 20.1", href: "https://www.vedicsamhita.in/ayurveda/ahrdaya/1/20?lang=en" },
        { label: "ADA · Oil pulling", href: "https://www.mouthhealthy.org/all-topics-a-z/oil-pulling" },
        { label: "Published lung injury case reports", href: "https://pubmed.ncbi.nlm.nih.gov/26518258/" },
      ],
    },
  },
  {
    id: "ocular",
    name: "Eyes, Scalp and Bathing",
    sanskrit: "Alochaka Pitta and Snana",
    timeWindow: "Bathing and screen time",
    cx: 132,
    cy: 60,
    topics: ["sensory"],
    demo: { time: "07:30 AM", modern: [60, 30, 45, 65], ayurvedic: [90, 94, 92, 88] },
    modern: {
      title: "A very hot shower and prolonged screen use",
      subtitle: "Heat exposure and eye comfort",
      explanation: "Very hot tap water can scald. Long stretches of screen use can contribute to dry-eye symptoms.",
      takeaway: "Scald risk and eye dryness have different causes.",
      references: [
        { label: "CPSC · Tap water scalds", href: "https://www.cpsc.gov/safety-education/safety-guides/kids-and-babies-home/avoiding-tap-water-scalds" },
        { label: "National Eye Institute · Dry eye", href: "https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/dry-eye" },
      ],
    },
    ayurvedic: {
      title: "Different water temperatures for head and body",
      subtitle: "The classical bathing discussion in Snana",
      explanation: "The Ashtanga Hridaya distinguishes warm water applied below the head from hot water applied to the head. It describes effects on hair and eyes in classical terms. This text does not quantify visual contrast, optic-nerve performance or scalp protection.",
      takeaway: "A classical bathing distinction with its original context.",
      verse: "उष्णाम्बुनाधःकायस्य परिषेको बलावहः । तेनैव तूत्तमाङ्गस्य बलहृत्केशचक्षुषाम्",
      references: [{ label: "Ashtanga Hridaya · Sutrasthana 2.16–17", href: dinacharya }],
    },
  },
  {
    id: "agni",
    name: "Digestion and Metabolic Fire",
    sanskrit: "Jatharagni and Grahani",
    timeWindow: "Morning hydration and meals",
    cx: 150,
    cy: 175,
    topics: ["digestion"],
    demo: { time: "05:00 AM & Meal Times", modern: [22, 40, 38, 35], ayurvedic: [98, 88, 94, 92] },
    modern: {
      title: "Iced water or cold brew on an empty stomach",
      subtitle: "What beverage temperature studies measured",
      explanation: "Small studies found that beverage temperature can briefly change temperature inside the stomach. Findings on how quickly liquid leaves the stomach vary, and one study of hot, warm and cold coffee found similar gastric emptying. These measurements do not demonstrate toxic buildup or loss of digestive enzymes.",
      takeaway: "Gastric emptying is distinct from the classical concept of Agni.",
      references: [
        { label: "Beverage temperature and gastric emptying study", href: "https://pubmed.ncbi.nlm.nih.gov/3356361/" },
        { label: "Coffee temperature and gastric function study", href: "https://pubmed.ncbi.nlm.nih.gov/2912011/" },
      ],
    },
    ayurvedic: {
      title: "Usha Jalapana and Anupana",
      subtitle: "Traditional morning water and accompanying liquids",
      explanation: "Usha Jalapana refers to drinking water early in the morning. Anupana is an accompanying vehicle for a preparation. Classical discussions use Agni to describe digestion and transformation. These ideas do not establish a universal water volume, a detox effect from copper vessels or improved absorption for all herbs taken with ghee or milk.",
      takeaway: "Agni and Anupana are traditional concepts.",
      verse: "समदोषः समाग्निश्च समधातुमलक्रियः",
      references: [
        { label: "CCRAS · Traditional daily routine", href: "https://ccras.nic.in/wp-content/uploads/2024/07/Ayurvedic-Advocacy-for-Health-Promotion.pdf#page=3" },
        { label: "Sushruta Samhita · Sutrasthana 15.41", href: "https://vedicreserve.miu.edu/sushrut/sushruta_sutra.html" },
        { label: "WHO · Ayurveda terminology", href: "https://www.who.int/publications/i/item/9789240064935" },
      ],
    },
  },
  {
    id: "muscle",
    name: "Cardiopulmonary and Muscle Reserve",
    sanskrit: "Vyayama and Ardhashakti",
    timeWindow: "Physical training",
    cx: 115,
    cy: 135,
    topics: ["movement"],
    demo: { time: "07:00 AM", modern: [50, 20, 28, 50], ayurvedic: [95, 90, 96, 88] },
    modern: {
      title: "High-intensity exercise and antiperspirants",
      subtitle: "Training effort and sweat reduction are separate effects",
      explanation: "Vigorous activity usually makes conversation difficult. The CDC’s talk test is one way to judge relative aerobic intensity. Antiperspirants temporarily reduce sweating in the area where they are used. Their effect on sweat ducts does not establish a change in lymphatic flow.",
      takeaway: "Exercise intensity depends on the person and activity.",
      references: [
        { label: "CDC · Measuring exercise intensity", href: "https://www.cdc.gov/physical-activity-basics/measuring/index.html" },
        { label: "National Cancer Institute · Antiperspirants", href: "https://www.cancer.gov/about-cancer/causes-prevention/risk/myths/antiperspirants-fact-sheet" },
      ],
    },
    ayurvedic: {
      title: "Ardhashakti and Udvartana",
      subtitle: "Classical exercise moderation and powder massage",
      explanation: "The Ashtanga Hridaya discusses Ardhashakti, or half strength, in the context of a person’s strength and the season. It also describes Udvartana, or powder massage. These accounts do not provide measurements of exercise intensity, immune function, muscle recovery or lymphatic drainage.",
      takeaway: "Half strength is a traditional guideline for effort.",
      verse: "शरीरचेष्टा या चेष्टा स्थैर्यार्था बलवर्धिनी",
      references: [
        { label: "Ashtanga Hridaya · Sutrasthana 2.10–15", href: dinacharya },
        { label: "Charaka Samhita · Sutrasthana 7.31", href: "https://www.siva.sh/caraka-samhita/sutra-sthana/7/31" },
      ],
    },
  },
  {
    id: "plantar",
    name: "Foot Massage and Sleep",
    sanskrit: "Padabhyanga",
    timeWindow: "Evening wind-down",
    cx: 150,
    cy: 330,
    topics: ["sleep", "digestion"],
    demo: { time: "10:00 PM", modern: [30, 18, 35, 40], ayurvedic: [90, 98, 96, 90] },
    modern: {
      title: "Late meals and evening screen use",
      subtitle: "Reflux symptoms and sleep timing",
      explanation: "Eating close to lying down can worsen symptoms in people with nighttime reflux. Bright screens before bedtime can delay sleep timing. Studies of people with nocturnal reflux have also found less esophageal acid exposure while lying on the left side than on the right. This is a reflux finding, with no measure of a foot-massage effect.",
      takeaway: "Meal timing, screen light and reflux are distinct factors.",
      references: [
        { label: "NIDDK · Meal timing and reflux", href: "https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/eating-diet-nutrition" },
        screenLight,
        { label: "Sleep position and nocturnal reflux study", href: "https://pubmed.ncbi.nlm.nih.gov/34928874/" },
      ],
    },
    ayurvedic: {
      title: "Padabhyanga, traditional foot massage",
      subtitle: "Foot massage and side-lying as separate parts of the example",
      explanation: "One passage in the Charaka Samhita discusses foot oil massage and includes a traditional claim about vision. The dashed line on the map illustrates that textual association. The verse below comes from a separate passage on the importance of sleep.",
      takeaway: "The map illustrates a classical association.",
      verse: "निद्रायत्तं सुखं दुःखं पुष्टिः कार्श्यं बलाबलम्",
      references: [
        { label: "Charaka Samhita · Sutrasthana 5.90–92", href: "https://vedicreserve.miu.edu/charaka/charaka_sutra.pdf#page=39" },
        { label: "Charaka Samhita · Sutrasthana 21.36", href: "https://www.siva.sh/caraka-samhita/sutra-sthana/21/36" },
      ],
    },
  },
];
