import Link from "next/link";
import { ArrowUpRight, BookOpen, Leaf, Stethoscope, Sun } from "lucide-react";

const TOPICS = [
  { kind: "Classical practices", title: "Shirodhara and relaxation research", icon: Leaf },
  { kind: "Samhita revision", title: "Charaka Sutrasthana and the Tridosha sites", icon: BookOpen },
  { kind: "Surgical heritage", title: "Rhinoplasty in the Sushruta tradition", icon: Stethoscope },
  { kind: "Exam preparation", title: "Building confidence for your viva", icon: Sun },
] as const;

export default function LandingReels() {
  return (
    <section aria-labelledby="short-study-heading" className="border-y border-surfaceBorder bg-surface py-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="site-container-wide">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="short-study-heading" className="font-heading text-[clamp(1.55rem,3vw,2.35rem)] font-bold leading-tight tracking-tight">
              Short study topics
            </h2>
            <p className="mt-2 text-sm text-foreground/75 sm:text-base">
              Ideas for quick revision across Samhita, clinical history, and viva preparation.
            </p>
          </div>
          <Link
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primaryText hover:underline"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            Open Instagram <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
          {TOPICS.map(({ kind, title, icon: Icon }) => (
            <li key={title} className="rounded-xl border border-surfaceBorder bg-background p-3 sm:p-4">
              <Icon className="mb-3 h-5 w-5 text-primaryText" aria-hidden="true" />
              <p className="text-xs font-semibold text-primaryText">{kind}</p>
              <h3 className="mt-1 text-sm font-semibold leading-snug sm:text-base">{title}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
