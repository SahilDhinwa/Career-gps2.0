import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Globe, MapPin, ShieldCheck, Stethoscope } from "lucide-react";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about ATREYA Med, an independent BAMS educational platform and Ayurveda knowledge hub operated by Sahil Dhinwa.",
  alternates: { canonical: "/about" },
};

const features = [
  {
    title: "BAMS Scholar Hub",
    description: "Curriculum-mapped handwritten notes, chapter-wise practice, Sanskrit mnemonics and university past papers for BAMS students.",
    href: "/bams-scholar",
    icon: BookOpen,
  },
  {
    title: "Clinical research & references",
    description: "Classical citation audits and a restricted Diagnosis Hub for verified research participants.",
    href: "/clinical-research/legal",
    icon: Stethoscope,
  },
  {
    title: "Ayurveda Global",
    description: "Explore Dinacharya, Ayurvedic herbs and traditional foundations at your own pace.",
    href: "/atreya",
    icon: Globe,
  },
];

const outlineLink = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-surfaceBorder bg-surface px-4 py-2 text-sm font-bold text-foreground hover:border-primaryText focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryText";

export default function AboutAtreyaPage() {
  return (
    <div data-page-main="" className="site-container-wide max-w-[78rem] space-y-9 pb-14 pt-5 sm:space-y-12 sm:pb-20 sm:pt-8">
      <header>
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground/75 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
        </Link>
        <div className="mt-3 grid items-stretch overflow-hidden rounded-3xl border border-surfaceBorder bg-surface lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col items-start justify-center p-5 sm:p-9 lg:p-11 xl:p-14">
            <h1 className="max-w-[16ch] font-heading font-bold text-foreground">About ATREYA Med</h1>
            <p className="mt-3 max-w-[36ch] text-lg font-semibold leading-snug text-primaryText sm:text-xl">Bringing classical Ayurvedic study into a modern learning platform.</p>
            <p className="mt-4 max-w-[55ch] text-sm leading-relaxed text-foreground/80 sm:text-base">
              {MERCHANT_INFO.brandName} ({MERCHANT_INFO.brandTagline}) makes structured Ayurvedic learning accessible to BAMS students across India and curious learners worldwide.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/bams-scholar" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primaryHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryText">
                Explore BAMS Scholar Hub <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link href="/contact" className={outlineLink}>Contact support</Link>
            </div>
          </div>
          <div className="relative aspect-[16/9] min-w-0 lg:aspect-auto">
            <Image src="/atreya-study-hero.webp" alt="Botanical sketches and fresh herbs beside a brass mortar and pestle" fill sizes="(min-width: 1280px) 540px, (min-width: 1024px) 44vw, 100vw" className="object-cover object-center" />
          </div>
        </div>
      </header>

      <section aria-labelledby="platform-heading">
        <h2 id="platform-heading" className="font-heading text-2xl font-bold sm:text-3xl">What you can explore</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-3 sm:gap-4">
          {features.map(({ title, description, href, icon: Icon }) => (
            <li key={href} className="min-w-0">
              <Link href={href} className="group flex h-full flex-col rounded-2xl border border-surfaceBorder bg-surface p-5 hover:border-primaryText focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryText sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-2 text-primaryText">
                  <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <ArrowRight className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-bold group-hover:underline">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/75">{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 border-t border-surfaceBorder pt-7 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] sm:pt-9">
        <section aria-labelledby="operator-heading" className="min-w-0 py-2 sm:pr-6">
          <h2 id="operator-heading" className="flex items-center gap-2 font-heading text-xl font-bold sm:text-2xl">
            <ShieldCheck className="h-5 w-5 shrink-0 text-primaryText" aria-hidden="true" /> Who operates ATREYA Med
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-foreground/80 sm:text-base">
            {MERCHANT_INFO.brandName} is independently owned and operated by <strong>{MERCHANT_INFO.legalName}</strong> ({MERCHANT_INFO.entityType}). Educational materials and clinical references are for academic study and information. They do not substitute for licensed medical advice, diagnosis, or treatment.
          </p>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-foreground/80 sm:text-base">ATREYA Med is independent and is not affiliated with, approved by, or endorsed by NCISM, any university, or any examination authority.</p>
          <Link href="/pricing" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primaryText underline underline-offset-4">View plans and pricing <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>

        <section aria-labelledby="office-heading" className="min-w-0 rounded-2xl border border-surfaceBorder bg-surface p-5 sm:p-6">
          <h2 id="office-heading" className="flex items-center gap-2 font-heading text-xl font-bold sm:text-2xl">
            <MapPin className="h-5 w-5 shrink-0 text-primaryText" aria-hidden="true" /> Office &amp; contact
          </h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-foreground/80 sm:text-base">
            {MERCHANT_INFO.addressLine1}<br />{MERCHANT_INFO.addressLine2}
          </address>
          <a href={MERCHANT_INFO.mapsHref} target="_blank" rel="noopener noreferrer" className={`${outlineLink} mt-4`}>
            Get directions on Google Maps <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-surfaceBorder pt-4 text-sm font-semibold text-primaryText">
            <a href={`mailto:${MERCHANT_INFO.email}`} className="break-all hover:underline">{MERCHANT_INFO.email}</a>
            <a href={MERCHANT_INFO.phoneHref} className="hover:underline">{MERCHANT_INFO.phoneDisplay}</a>
          </div>
        </section>
      </div>
    </div>
  );
}
