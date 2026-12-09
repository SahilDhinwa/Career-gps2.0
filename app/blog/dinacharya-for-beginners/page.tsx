import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AYURVEDA_BASICS_PATH } from "../../../lib/analytics/ayurveda-basics";
import { BLOG_PATH, DINACHARYA_GUIDE as guide } from "../../../lib/content/blog";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://atreya-med.vercel.app";
const articleData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  mainEntityOfPage: new URL(guide.path, siteUrl).href,
  headline: guide.title,
  description: guide.description,
  datePublished: guide.published,
  author: { "@type": "Organization", name: "ATREYA Med", url: new URL("/about", siteUrl).href },
};

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: guide.path },
  openGraph: {
    type: "article", siteName: "ATREYA Med", url: guide.path, title: guide.title,
    description: guide.description, publishedTime: guide.published, images: ["/atreya-study-hero.webp"],
  },
  twitter: { card: "summary_large_image", title: guide.title, description: guide.description, images: ["/atreya-study-hero.webp"] },
};

export default function DinacharyaGuidePage() {
  return (
    <article className="site-container py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-3xl">
        <Link href={BLOG_PATH} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primaryText hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Ayurveda Blog
        </Link>
        <header className="mt-4 border-b border-surfaceBorder pb-7">
          <h1 className="text-balance font-heading text-3xl font-bold sm:text-5xl">{guide.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-foreground/80">{guide.description}</p>
          <p className="mt-4 text-sm text-foreground/80">
            <Link href="/about" className="font-semibold text-primaryText underline underline-offset-4">ATREYA Med</Link>
            <span aria-hidden="true"> · </span><time dateTime={guide.published}>10 December 2026</time>
          </p>
        </header>

        <div className="mt-8 space-y-8 leading-relaxed text-foreground/85">
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground">What does Dinacharya mean?</h2>
            <p className="mt-3">Dinacharya is the Ayurvedic term for a daily regimen. Classical descriptions organize routines around the day. Studying those descriptions can help you understand how traditional texts present everyday practices. For a first week of planning, begin by observing the schedule you already keep.</p>
          </section>
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground">Plan one activity for your first week</h2>
            <ol className="mt-3 list-decimal space-y-3 pl-6 marker:font-semibold marker:text-primaryText">
              <li><strong>Choose a moment you can recognize.</strong> If you work shifts, try “after my first meal” or “before I get ready for bed.” On a predictable schedule, a clock time may be easier.</li>
              <li><strong>Use the Plan tab.</strong> In the Dinacharya planner, add a repeating activity. Give it a name you can act on quickly, such as “Write tomorrow’s first task.” Set a time that fits most days and use the activity name to remind you of the cue.</li>
              <li><strong>Check in from Today.</strong> Mark the activity complete when you do it. At the end of the week, look at your seven-day history. Pick one adjustment for the following week, such as moving the activity to a time you already have free.</li>
            </ol>
          </section>
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground">Read traditional descriptions and health claims separately</h2>
            <p className="mt-3">Use the WHO terminology reference to check the meaning of Ayurvedic terms. For claims about health outcomes or specific treatments, look for evidence about the practice and outcome being discussed. The NCCIH overview summarizes what researchers know about several Ayurvedic approaches and flags safety questions.</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><a href="https://www.who.int/publications/i/item/9789240064935" className="font-semibold text-primaryText underline underline-offset-4">WHO international standard terminologies on Ayurveda</a></li>
              <li><a href="https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth" className="font-semibold text-primaryText underline underline-offset-4">NCCIH overview of Ayurvedic medicine</a></li>
            </ul>
          </section>
        </div>

        <section aria-label="Try the free tools" className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-surfaceBorder bg-surface p-5">
          <Link href="/dinacharya" className="inline-flex min-h-11 items-center gap-2 font-bold text-primaryText underline underline-offset-4">
            Open the free planner <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href={AYURVEDA_BASICS_PATH} className="inline-flex min-h-11 items-center font-semibold text-primaryText underline underline-offset-4">Take the free Ayurveda Basics lesson</Link>
        </section>
      </div>
    </article>
  );
}
