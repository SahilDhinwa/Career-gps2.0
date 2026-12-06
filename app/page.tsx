"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  FlaskConical,
  Globe,
  Heart,
  Leaf,
  MessageSquarePlus,
  Moon,
  Send,
  ShieldCheck,
  Stethoscope,
  Sun,
} from "lucide-react";
import BatmanScrollDashboard from "../components/BatmanScrollDashboard";
import GlobalSearchBar from "../components/GlobalSearchBar";
import LandingReels from "../components/LandingReels";

const STUDY_TOOLS = [
  { title: "Handwritten notes", description: "Subject-wise revision", href: "/short-notes", icon: BookOpen },
  { title: "MCQ practice", description: "Chapter and exam practice", href: "/mcq-practice", icon: ClipboardList },
  { title: "Dinacharya", description: "Interactive daily routine", href: "/dinacharya", icon: Sun },
  { title: "Diagnosis Hub", description: "Verified clinician research", href: "/diagnosis-hub", icon: Stethoscope },
] as const;

const DISCOVERY_TOPICS = [
  {
    id: "doshas",
    label: "Doshas & constitution",
    title: "Why does Ayurveda describe different body types?",
    description: "Explore Prakriti, the traditional concept of individual constitution, and the roles of Vata, Pitta, and Kapha.",
    insight: "These are traditional ways of describing individual tendencies. They do not correspond to established genetic classifications.",
    href: "/atreya/diagnostics",
    action: "Explore the doshas",
    icon: Leaf,
  },
  {
    id: "routine",
    label: "Daily routines",
    title: "Where do familiar wellness rituals come from?",
    description: "Dinacharya describes routines around waking, hygiene, movement, and rest.",
    insight: "Specific practices have different levels of scientific evidence.",
    href: "/atreya/daily-regimen",
    action: "Explore the daily routine",
    icon: Sun,
  },
  {
    id: "herbs",
    label: "Herbs & preparations",
    title: "What makes an herb more than a supplement?",
    description: "Meet Haridra, Ashwagandha, and Dravyaguna, the traditional study of substances, their properties, and preparations.",
    insight: "Safety and effectiveness require evidence for each specific product and claim.",
    href: "/atreya/gut-brain-pharmacology",
    action: "Explore herbal knowledge",
    icon: FlaskConical,
  },
  {
    id: "massage",
    label: "Massage & relaxation",
    title: "What is the tradition behind Ayurvedic massage?",
    description: "Discover the historical context of Abhyanga and Shirodhara.",
    insight: "Research into their effects is ongoing. Claims about brainwaves or hormones should not be treated as settled.",
    href: "/atreya/science-vault",
    action: "Explore the Science Vault",
    icon: Moon,
  },
] as const;

const FEEDBACK_TAGS = [
  "👍 Experimental UI बहुत अच्छा है",
  "📒 हस्तलिखित (Handwritten) नोट्स सबसे अच्छे हैं",
  "🎨 फ़ॉन्ट या रंग में बदलाव करें",
  "📚 अन्य विषयों के नोट्स भी जोड़ें",
];

const primaryAction =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primaryHover";
const secondaryAction =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-surfaceBorder bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-colors hover:border-primaryText";
const sectionTitle = "font-heading text-[clamp(1.65rem,3.25vw,2.65rem)] font-bold leading-tight tracking-[-0.035em]";
const sectionSpacing = "py-[clamp(2.75rem,5.5vw,5rem)]";

export default function LandingPage() {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTopic, setActiveTopic] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [selectedQuickTag, setSelectedQuickTag] = useState("");

  useEffect(() => { setMounted(true); }, []);

  function handleSendFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = feedbackText.trim();
    if (!selectedQuickTag && !message) return;
    const combinedMessage = [
      "[ATREYA Med Student Feedback]",
      `• Topic: ${selectedQuickTag || "General Suggestion"}`,
      message && `• Message: ${message}`,
    ].filter(Boolean).join("\n");
    window.open(
      `https://wa.me/918764948303?text=${encodeURIComponent(combinedMessage)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  if (mounted && (theme === "batman" || resolvedTheme === "batman")) {
    return <BatmanScrollDashboard />;
  }

  const topic = DISCOVERY_TOPICS[activeTopic];
  const TopicIcon = topic.icon;

  return (
    <div className="bg-background text-foreground">
      <section aria-labelledby="home-heading" className="relative z-10">
        <div className="site-container-wide grid items-center gap-7 pb-8 pt-[clamp(2rem,5.5vw,5rem)] md:grid-cols-[minmax(0,1.14fr)_minmax(0,0.86fr)] md:gap-[clamp(1.75rem,4vw,4rem)] md:pb-11">
          <div className="min-w-0">
            <p className="mb-3 text-sm font-semibold text-primaryText">BAMS, AIAPGET &amp; Ayurveda learning</p>
            <h1 id="home-heading" className="max-w-[13ch] font-heading text-[clamp(2.2rem,5.25vw,4.85rem)] font-bold leading-[1.03] tracking-[-0.06em]">
              Study Ayurveda <span className="text-primaryText">with clarity.</span>
            </h1>
            <p className="mt-4 max-w-[32rem] text-[clamp(0.95rem,1.65vw,1.125rem)] leading-relaxed text-[#46594f] dark:text-[#bbcbc1]">
              Prepare for BAMS and AIAPGET with handwritten notes and practice questions, or explore Ayurveda at your own pace.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link href="/bams-scholar" className={primaryAction}>
                BAMS Scholar Hub <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <a href="#global-discovery-box" className={secondaryAction}>
                <Globe className="h-4 w-4 shrink-0 text-primaryText" aria-hidden="true" /> New to Ayurveda?
              </a>
            </div>
            <div className="mt-6 max-w-xl md:mt-7">
              <GlobalSearchBar compact />
            </div>
          </div>

          <div className="relative aspect-[1.65] overflow-hidden rounded-[clamp(1.15rem,2.5vw,1.75rem)] bg-[#263e31] md:aspect-[1.08] max-md:max-h-[20rem]">
            <Image
              src="/atreya-study-hero.webp"
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1344px) 540px, (min-width: 768px) 42vw, 94vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <nav aria-label="Quick study tools" className="site-container-wide pb-[clamp(1.75rem,3.5vw,3.5rem)]">
        <ul className="grid grid-cols-2 gap-2.5 min-[1050px]:grid-cols-4 md:gap-3">
          {STUDY_TOOLS.map(({ title, description, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full min-h-[5.25rem] min-w-0 flex-wrap items-center gap-2.5 rounded-xl border border-surfaceBorder bg-surface p-3 transition-colors hover:border-primaryText sm:flex-nowrap sm:p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#edf2ea] text-primaryText dark:bg-[#223027]">
                  <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 basis-full sm:basis-auto">
                  <span className="block text-sm font-bold leading-tight">{title}</span>
                  <span className="mt-1 block text-xs leading-snug text-[#506358] dark:text-[#bbcbc1]">{description}</span>
                </span>
                <ArrowUpRight className="hidden h-4 w-4 shrink-0 text-primaryText sm:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section
        id="global-discovery-box"
        aria-labelledby="global-discovery-heading"
        className={`${sectionSpacing} scroll-mt-20 border-y border-surfaceBorder bg-[#eef3ed] dark:bg-[#131c16]`}
      >
        <div className="site-container-wide">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="global-discovery-heading" className={sectionTitle}>Explore Ayurveda</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/75 sm:text-base">
                Start with a familiar topic and discover its traditional context.
              </p>
            </div>
            <Link href="/atreya" className="inline-flex min-h-11 items-center gap-2 font-bold text-primaryText hover:underline">
              Ayurveda Global Hub <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(12.75rem,0.36fr)_minmax(0,1fr)] md:gap-4">
            <div role="group" aria-label="Discovery topics" className="grid grid-cols-2 content-start gap-2 rounded-2xl border border-surfaceBorder bg-surface p-2 md:grid-cols-1 md:p-3">
              {DISCOVERY_TOPICS.map(({ id, label, icon: Icon }, index) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activeTopic === index}
                  aria-controls="discovery-detail"
                  onClick={() => setActiveTopic(index)}
                  className={`flex min-h-12 min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm font-semibold leading-tight transition-colors sm:px-3 ${
                    activeTopic === index
                      ? "border-primaryText bg-[#e8f0e6] text-primaryText dark:bg-[#23382b]"
                      : "border-transparent text-foreground/80 hover:border-surfaceBorder hover:bg-background"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> {label}
                </button>
              ))}
            </div>

            <div id="discovery-detail" className="rounded-2xl border border-surfaceBorder bg-surface p-[clamp(1rem,3.5vw,2.75rem)]">
              <div aria-live="polite" aria-atomic="true">
                <TopicIcon className="mb-3 h-6 w-6 text-primaryText" aria-hidden="true" />
                <h3 className="max-w-2xl font-heading text-[clamp(1.3rem,2.7vw,2.15rem)] font-bold leading-tight tracking-tight">{topic.title}</h3>
                <p className="mt-3 max-w-[42rem] leading-relaxed text-foreground/80">{topic.description}</p>
                <p className="mt-2 max-w-[42rem] text-sm leading-relaxed text-foreground/70">{topic.insight}</p>
              </div>
              <Link href={topic.href} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primaryText underline-offset-4 hover:underline">
                {topic.action} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="study-path-heading" className={sectionSpacing}>
        <div className="site-container-wide grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-4">
          <div className="rounded-2xl border border-surfaceBorder bg-surface p-[clamp(1.15rem,3.5vw,2.5rem)]">
            <BookOpen className="mb-4 h-6 w-6 text-primaryText" aria-hidden="true" />
            <h2 id="study-path-heading" className={sectionTitle}>Study by professional year</h2>
            <p className="mt-3 max-w-xl text-foreground/75">
              Find year-wise BAMS resources, Samhita revision, and exam practice for Prof I, II, and III.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/bams-scholar" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primaryText hover:underline">
                View all BAMS years <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/bams-hub" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primaryText hover:underline">
                Second Professional Hub <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid content-center gap-2.5 rounded-2xl border border-surfaceBorder bg-surface p-[clamp(1.15rem,3.5vw,2.5rem)]">
            <Link href="/interactive-topics" className="group flex min-h-12 items-center gap-3 rounded-xl border border-surfaceBorder p-3 text-sm font-semibold transition-colors hover:border-primaryText">
              <Activity className="h-5 w-5 shrink-0 text-primaryText" aria-hidden="true" />
              <span className="flex-1">Interactive clinical modules</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-primaryText" aria-hidden="true" />
            </Link>
            <Link href="/e-books" className="group flex min-h-12 items-center gap-3 rounded-xl border border-surfaceBorder p-3 text-sm font-semibold transition-colors hover:border-primaryText">
              <BookOpen className="h-5 w-5 shrink-0 text-primaryText" aria-hidden="true" />
              <span className="flex-1">E-book library</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-primaryText" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <LandingReels />

      <section id="student-testing-zone" aria-labelledby="feedback-heading" className={`${sectionSpacing} scroll-mt-20 border-t border-surfaceBorder`}>
        <div className="site-container-wide grid gap-5 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <div>
            <MessageSquarePlus className="mb-4 h-6 w-6 text-primaryText" aria-hidden="true" />
            <h2 id="feedback-heading" className={sectionTitle}>Help improve ATREYA Med</h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-foreground/75 sm:text-base">
              Try the <Link href="/atreya/daily-regimen" className="font-semibold text-primaryText underline underline-offset-4">interactive daily routine</Link>
              {" "}or share an idea about how the site could work better for your studies.
            </p>
          </div>
          <form onSubmit={handleSendFeedback} className="space-y-4 rounded-2xl border border-surfaceBorder bg-surface p-[clamp(1rem,3vw,1.65rem)]">
            <div role="group" aria-label="Feedback topics" className="flex flex-wrap gap-2">
              {FEEDBACK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={selectedQuickTag === tag}
                  onClick={() => setSelectedQuickTag(selectedQuickTag === tag ? "" : tag)}
                  className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    selectedQuickTag === tag ? "border-primary bg-primary text-white" : "border-surfaceBorder bg-background hover:border-primaryText"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <label htmlFor="home-feedback" className="block text-sm font-semibold">Your suggestion</label>
            <textarea
              id="home-feedback"
              rows={2}
              value={feedbackText}
              onChange={(event) => setFeedbackText(event.target.value)}
              placeholder="Write in Hindi or English"
              className="block w-full resize-y rounded-xl border border-surfaceBorder bg-background px-3 py-2 text-sm placeholder:text-foreground/60"
            />
            <button type="submit" disabled={!feedbackText.trim() && !selectedQuickTag} className={`${primaryAction} disabled:cursor-not-allowed disabled:opacity-50`}>
              <Send className="h-4 w-4" aria-hidden="true" /> Continue to WhatsApp
            </button>
          </form>
        </div>
      </section>

      <section aria-labelledby="support-atreya-heading" className={`${sectionSpacing} border-t border-surfaceBorder bg-surface`}>
        <div className="site-container-wide">
          <div className="grid items-center gap-6 rounded-[clamp(1rem,2vw,1.5rem)] border border-surfaceBorder bg-background p-[clamp(1.15rem,4vw,2.75rem)] md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-primaryText">
                <Heart className="h-4 w-4" aria-hidden="true" /> Support ATREYA Med
              </p>
              <h2 id="support-atreya-heading" className={sectionTitle}>Buy Me A Jet</h2>
              <p className="mt-3 max-w-xl text-foreground/80">
                Help keep high-quality Ayurveda learning accessible. Your support helps us build study tools, improve notes, and review educational content.
              </p>
              <p className="mt-3 text-sm text-foreground/75">
                Scan with any UPI app. Contributions are optional and do not unlock paid access.
              </p>
            </div>
            <figure className="mx-auto w-fit">
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <Image
                  src="/QR_1780487966.png"
                  alt="UPI QR code for a voluntary contribution to ATREYA Med"
                  width={600}
                  height={600}
                  sizes="(max-width: 768px) 58vw, 192px"
                  className="h-auto w-[min(58vw,12rem)] rounded-lg"
                />
              </div>
              <figcaption className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-foreground/75">
                <ShieldCheck className="h-4 w-4 text-successText" aria-hidden="true" /> Voluntary UPI contribution
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </div>
  );
}
