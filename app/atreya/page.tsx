import Link from "next/link";
import styles from "./global-hub.module.css";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Microscope,
  Activity,
  FlaskConical,
  GitMerge,
  Users,
  Stethoscope,
  CheckCircle2,
  Sun,
  Clock,
  Eye,
  ShieldAlert,
  CalendarClock,
} from "lucide-react";

const STRATEGIC_PHASES = [
  {
    step: "01",
    phase: "MONTHS 1–6",
    status: "ACTIVE NOW",
    title: "Establish Scientific Authority",
    desc: "Translate classical Sanskrit Samhitas into peer-grade biomedical language. Demonstrate Ayurveda as a 5,000-year-old clinical science through evidence-based monographs and diagnostic profilers.",
    pillarsIncluded: "Powers Pillars 01, 02 & 03",
  },
  {
    step: "02",
    phase: "MONTHS 6–12",
    status: "CURRICULUM OPEN",
    title: "Gateway Clinical Education",
    desc: "Replace commercialized 200-hour 'spa certificates' with rigorous training in Tridosha physiology, Sapta Dhatu tissue kinetics, Srotas micro-channels, and Shatkriyakala pathogenesis.",
    pillarsIncluded: "Powers Pillar 04",
  },
  {
    step: "03",
    phase: "YEAR 2 & BEYOND",
    status: "ECOSYSTEM EXPANSION",
    title: "The Global Vaidya Movement",
    desc: "Host digital clinical symposiums, case-study debates, and research exchanges connecting authentic BAMS doctors and Vaidyas in India directly with international medical learners.",
    pillarsIncluded: "Powers Pillar 05",
  },
];

const GLOBAL_PILLARS = [
  {
    slug: "science-vault",
    tone: "science",
    number: "01",
    phaseTag: "Phase 1 • Research Vault",
    title: "Beyond the Spa: Clinical Science Vault",
    subtitle: "Research Monograph + Interactive Neuro-Physiological X-Ray Lab",
    desc: "Read our flagship paper 'Beyond the Spa: The Clinical Reality of Ayurvedic Internal Medicine' and inspect the trigeminal, vagal, and HPA-axis mechanisms behind Shirodhara, Abhyanga, and Nasya.",
    cta: "Open Science Vault",
    highlights: ["Full Research Paper", "3 Interactive X-Ray Decoders", "Samhita Citations"],
    icon: Microscope,
    spanFull: false,
  },
  {
    slug: "diagnostics",
    tone: "constitution",
    number: "02",
    phaseTag: "Phase 1 • Precision Medicine",
    title: "Prakriti, Vikriti & Agni Diagnostic Lab",
    subtitle: "Research Monograph + Charaka Vimanasthana Clinical Profiler",
    desc: "Read 'Decoding Prakriti: The Original Personalized Medicine' (genomic & epigenetic correlations) and run a multi-parameter constitutional and metabolic fire (Jatharagni) assessment.",
    cta: "Launch Diagnostic Lab",
    highlights: ["Epigenetics Paper", "5-Step Clinical Profiler", "Pathya Regimen Output"],
    icon: Activity,
    spanFull: false,
  },
  {
    slug: "gut-brain-pharmacology",
    tone: "herbs",
    number: "03",
    phaseTag: "Phase 1 • Enteric & Herbal Science",
    title: "The Gut-Brain Axis & Dravyaguna Lab",
    subtitle: "Enteric Neurology Paper + Classical Anupana Pharmacokinetics",
    desc: "Explore 'The Gut-Brain Axis: What Ayurveda Knew 3,000 Years Ago' (linking Grahani, Ama, and Prana Vata to the microbiome) plus why herbs like Ashwagandha and Brahmi require specific lipid carriers.",
    cta: "Explore Pharmacology Vault",
    highlights: ["Gut-Brain Research Paper", "Rasa-Virya-Vipaka Matrix", "Anupana Carrier Science"],
    icon: FlaskConical,
    spanFull: false,
  },
  {
    slug: "gateway-curriculum",
    tone: "course",
    number: "04",
    phaseTag: "Phase 2 • Gateway Course",
    title: "Foundations of Clinical Ayurveda",
    subtitle: "4-Module Structured Syllabus + Tactical Pathogenesis Flowcharts",
    desc: "Our flagship international curriculum stripping away commercial fluff. Master Dosha subtypes, the 7 Dhatu tissue transformations, Srotas pathology, and the 6 stages of Shatkriyakala.",
    cta: "Open Course & Flowcharts",
    highlights: ["4 Core Syllabus Modules", "Interactive Shatkriyakala Map", "Self-Assessment Checklists"],
    icon: GitMerge,
    spanFull: false,
  },
  {
    slug: "global-symposium",
    tone: "symposium",
    number: "05",
    phaseTag: "Phase 3 • 8 Specialties & Community",
    title: "Ashtanga Specialties & Indo-Global Vaidya Symposiums",
    subtitle: "The 8 Hospital Departments of Classical Ayurveda + Live Case Exchanges",
    desc: "Inspect all 8 classical branches—including Acharya Sushruta's reconstructive surgery (Shalya Tantra), internal medicine (Kayachikitsa), and toxicology—and join clinical dialogues with Indian BAMS scholars.",
    cta: "Enter Specialties & Symposium Hub",
    highlights: ["All 8 Ashtanga Faculties", "Sushruta Surgical Instruments", "Indo-Global Case Rounds"],
    icon: Users,
    spanFull: true,
  },
];

const DAILY_SCHEDULE_HIGHLIGHTS = [
  {
    time: "04:30 – 06:00 AM",
    title: "Circadian Awakening",
    detail: "Brahma Muhurta cortisol-serotonin sync, Usha Jalapana hydration & autonomic bowel clearance.",
    icon: Sun,
  },
  {
    time: "06:00 – 07:00 AM",
    title: "8 Cranial & Sensory Protocols",
    detail: "Botanical oral care, copper lingual debridement, Anu Taila nasal neuro-prophylaxis & oil pulling.",
    icon: Eye,
  },
  {
    time: "07:00 – 08:30 AM",
    title: "Somatic & Dermal Conditioning",
    detail: "Transdermal Abhyanga lipid massage, Ardhashakti calibrated exercise & Pratiloma powder friction.",
    icon: Activity,
  },
  {
    time: "ALL-DAY DEFENSE",
    title: "Modern Toxicology vs. Samhita",
    detail: "Evidence-based critiques of SLS cleansers, Chlorhexidine rinses, Gutkha/OSMF & aluminum deodorants.",
    icon: ShieldAlert,
  },
];

const HUB_SECTION_LINKS = [
  { href: "#daily-protocol", label: "Daily Routine (Dinacharya)" },
  { href: "#clinical-pillars", label: "5 Clinical Pillars" },
  { href: "#roadmap", label: "3-Phase Roadmap" },
];

export default function AyurvedaGlobalMasterPage() {
  const sectionLinks = HUB_SECTION_LINKS.map(({ href, label }) => (
    <a key={href} href={href} className={styles.utilityLink}>{label}</a>
  ));

  return (
    <div>
      <nav aria-label="Global Hub navigation" className={styles.navigation}>
        <div className={styles.shell + " flex flex-wrap items-center justify-between gap-x-5 py-1"}>
          <Link href="/" className={styles.utilityLink}>
            <ArrowLeft size={16} aria-hidden="true" /> Home
          </Link>
          <div className="hidden flex-wrap gap-x-5 lg:flex">{sectionLinks}</div>
          <Link href="/bams-scholar" className={styles.utilityLink}>
            <Stethoscope size={16} aria-hidden="true" /> India BAMS Scholar Hub →
          </Link>
        </div>
      </nav>

      <div className={styles.shell}>
        <section className={styles.hero} aria-labelledby="global-hub-title">
          <div>
            <p className={styles.label + " mb-4 flex items-center gap-2"}>
              <Globe size={17} aria-hidden="true" /> ATREYA Global Portal
            </p>
            <h1 className={styles.heroTitle} id="global-hub-title">
              Clinical Ayurveda <span>Global Command Center</span>
            </h1>
            <p className={styles.lead + " mt-5"}>
              Explore Ayurveda&apos;s classical concepts, the context in which they developed, and how researchers study specific practices today.
            </p>
          </div>

          <div className={styles.entryPanel}>
            <h2 className="text-[clamp(1.65rem,3vw,2.25rem)]">New to Ayurveda?</h2>
            <p className={styles.lead + " mb-5 mt-2.5"}>
              Start with a free English lesson on three terms you&apos;ll encounter throughout Ayurveda.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/atreya/ayurveda-basics" className={styles.action}>
                Start free lesson <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/dinacharya" className={styles.action + " " + styles.secondaryAction}>
                <Sun size={16} aria-hidden="true" /> Daily Routine Planner
              </Link>
            </div>
          </div>

          <div className={styles.heroDetails + " space-y-1 border-l border-surfaceBorder pl-3.5 text-sm text-foreground"}>
            <p>A.T.R.E.Y.A. — Ayurvedic Traditional Research &amp; Education for Youth Abroad</p>
            <p className={styles.label}>NCISM Curriculum Aligned</p>
          </div>
        </section>

        <nav aria-label="Global Hub sections" className="mb-6 flex flex-wrap gap-x-5 border-y border-surfaceBorder lg:hidden">
          {sectionLinks}
        </nav>

        <section id="daily-protocol" className={styles.hubSection + " " + styles.feature} data-hub-tone="routine" aria-labelledby="routine-title">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-[67ch]">
              <p className={styles.label + " mb-2 flex items-center gap-2"}>
                <CalendarClock size={16} className="shrink-0" aria-hidden="true" /> Practical Day-to-Day Living • Applied Chronobiology
              </p>
              <h2 id="routine-title" className={styles.hubHeading}>Dinacharya daily routine</h2>
              <p className={styles.lead + " mt-3"}>
                Use the planner to organize your day from waking to sleep, set reminders, and study classical Ayurveda references alongside your checklist.
              </p>
            </div>
            <Link href="/dinacharya" className={styles.action}>
              <Clock size={16} className="shrink-0" aria-hidden="true" />
              Open daily routine planner
              <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DAILY_SCHEDULE_HIGHLIGHTS.map(({ time, title, detail, icon: Icon }) => (
              <li key={time} className="rounded-xl border border-surfaceBorder bg-surface p-4 sm:p-5">
                <div className={styles.label + " mb-3 flex items-center justify-between gap-2"}>
                  <span>{time}</span>
                  <Icon size={17} className="shrink-0" aria-hidden="true" />
                </div>
                <h3 className="text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground">{detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="clinical-pillars" className={styles.hubSection} aria-labelledby="pillars-title">
          <header className="mb-6 border-b border-surfaceBorder pb-4">
            <p className={styles.label + " mb-2"}>Core Academic Architecture</p>
            <h2 id="pillars-title" className={styles.hubHeading}>The 5 Clinical Pillars of ATREYA</h2>
            <p className={styles.lead + " mt-2"}>Select any pillar to enter its research monograph &amp; interactive diagnostic lab.</p>
          </header>

          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {GLOBAL_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.slug}
                  data-hub-tone={pillar.tone}
                  className={styles.panel + " flex flex-col items-start" + (pillar.spanFull ? " md:col-span-2" : "")}
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--hub-wash)] text-primaryText">
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <div className={styles.label}>
                      <span className="block">Pillar {pillar.number}</span>
                      <span className="block text-[var(--hub-muted)]">{pillar.phaseTag}</span>
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-[1.65rem]">{pillar.title}</h3>
                  <p className="mt-2 text-sm font-semibold text-primaryText">{pillar.subtitle}</p>
                  <p className="mb-5 mt-3 max-w-[68ch] text-[var(--hub-muted)]">{pillar.desc}</p>
                  <div className="mt-auto w-full border-t border-surfaceBorder pt-4">
                    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-[var(--hub-muted)]">
                      {pillar.highlights.map((tag) => (
                        <li key={tag} className="inline-flex items-center gap-1.5">
                          <CheckCircle2 size={14} className="shrink-0 text-primaryText" aria-hidden="true" /> {tag}
                        </li>
                      ))}
                    </ul>
                    <Link href={"/atreya/" + pillar.slug} className={styles.utilityLink}>
                      {pillar.cta} <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="roadmap" className={styles.hubSection + " pb-12"} aria-labelledby="roadmap-title">
          <header className="mb-6 border-b border-surfaceBorder pb-4">
            <p className={styles.label + " mb-2"}>Long-Term Rollout</p>
            <h2 id="roadmap-title" className={styles.hubHeading}>The 3-Phase Global Roadmap</h2>
          </header>
          <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
            {STRATEGIC_PHASES.map((item) => (
              <li key={item.step} className="flex flex-col rounded-xl border border-surfaceBorder bg-surface p-5 sm:p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--hub-muted)]">Phase {item.step} • {item.phase}</span>
                  <span className={styles.label + " rounded-md bg-[var(--hub-wash)] px-2 py-1"}>{item.status}</span>
                </div>
                <h3 className="text-xl">{item.title}</h3>
                <p className="mb-4 mt-2 text-sm leading-relaxed text-[var(--hub-muted)]">{item.desc}</p>
                <div className={styles.label + " mt-auto flex items-center justify-between gap-3 border-t border-surfaceBorder pt-3"}>
                  <span>{item.pillarsIncluded}</span>
                  <CheckCircle2 size={16} className="shrink-0" aria-hidden="true" />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
