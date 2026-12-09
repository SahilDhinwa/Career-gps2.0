import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LessonActions from "./LessonActions";
import { AYURVEDA_BASICS_PATH } from "../../../lib/analytics/ayurveda-basics";

const title = "Ayurveda Basics: The Three Doshas";
const description = "A free English lesson on Vata, Pitta and Kapha and how to read traditional Ayurveda terminology.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: AYURVEDA_BASICS_PATH },
  openGraph: { type: "website", siteName: "ATREYA Med", title, description, url: AYURVEDA_BASICS_PATH },
  twitter: { card: "summary", title, description },
};

const doshas = [
  { name: "Vata", description: "Associated with movement. Classical texts use Vata when discussing processes such as breathing and bodily motion." },
  { name: "Pitta", description: "Associated with transformation. Digestion is a common example when learning how classical texts use Pitta." },
  { name: "Kapha", description: "Associated with stability and cohesion. Classical descriptions link Kapha with support and lubrication." },
];

export default function AyurvedaBasicsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <Link href="/atreya" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primaryText hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> ATREYA Global Portal
      </Link>

      <header className="mt-5 rounded-2xl border border-surfaceBorder bg-surface px-5 py-8 sm:px-9 sm:py-10">
        <p className="mb-3 text-sm font-semibold text-primaryText">Free beginner lesson</p>
        <h1 className="text-balance font-heading text-3xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-foreground/80">
          Ayurveda is a traditional system of medicine that originated in India. Many of its classical texts describe bodily functions using three concepts called <em>doshas</em>. Together, they are known as <em>tridosha</em>.
        </p>
      </header>

      <section aria-labelledby="dosha-heading" className="mt-8">
        <h2 id="dosha-heading" className="font-heading text-2xl font-bold">What do the terms mean?</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {doshas.map(({ name, description }) => (
            <div key={name} className="rounded-xl border border-surfaceBorder bg-surface p-5">
              <dt className="font-heading text-xl font-bold">{name}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-foreground/80">{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="evidence-heading" className="mt-8">
        <h2 id="evidence-heading" className="font-heading text-2xl font-bold">How to read a traditional claim</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-foreground/80">
          A passage linking Pitta with digestion describes the traditional framework. A claim that a particular treatment improves a digestive condition needs separate clinical evidence for that specific treatment and condition. Keep this distinction in mind when comparing an Ayurvedic text with a modern research paper.
        </p>
        <p className="mt-3 text-sm text-foreground/80">This lesson introduces vocabulary for study. For personal medical decisions, speak with a qualified health professional.</p>
        <ul className="mt-4 space-y-2 text-sm">
          <li><a className="font-semibold text-primaryText underline underline-offset-4" href="https://www.who.int/publications/b/55789">WHO international standard terminology on Ayurveda</a></li>
          <li><a className="font-semibold text-primaryText underline underline-offset-4" href="https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth">NCCIH overview of Ayurveda · evidence and safety</a></li>
        </ul>
      </section>

      <Suspense>
        <LessonActions />
      </Suspense>
    </article>
  );
}
