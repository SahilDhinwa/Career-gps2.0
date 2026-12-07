import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { canPreviewAsAdmin } from "../../../lib/auth/admin";

export const metadata: Metadata = {
  title: "Admin Site Explorer",
  robots: { index: false, follow: false },
};

const SECTIONS = [
  {
    title: "Learning and daily tools",
    links: [
      { href: "/dinacharya", label: "Dinacharya planner" },
      { href: "/bams-scholar", label: "BAMS Scholar Hub" },
      { href: "/e-books", label: "E-book Library" },
      { href: "/atreya", label: "Ayurveda Global" },
    ],
  },
  {
    title: "Clinical tools and research",
    links: [
      { href: "/diagnosis-hub", label: "Diagnosis Hub" },
      { href: "/admin/clinical-research", label: "Clinical research dashboard" },
      { href: "/admin/finance", label: "Finance dashboard" },
    ],
  },
  {
    title: "Preview and review",
    links: [
      { href: "/atreya/daily-regimen", label: "Daily regimen lesson preview" },
      { href: "/atreya/diagnostics", label: "Ayurveda diagnostics preview" },
      { href: "/atreya/gateway-curriculum", label: "Ayurveda curriculum preview" },
      { href: "/experimental", label: "Experimental design lab" },
      { href: "/interactive-topics/sketchfab", label: "3D Botanical Studio rights status" },
    ],
  },
];

export default async function AdminExplorePage() {
  if (!(await canPreviewAsAdmin())) notFound();

  return (
    <div className="site-container-wide py-10 sm:py-14">
      <Link href="/admin" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primaryText">
        <ArrowLeft size={17} aria-hidden="true" /> Back to Batcomputer
      </Link>
      <h1 className="mt-4 font-heading text-4xl font-bold">Site explorer</h1>
      <p className="mt-2 text-foreground/75">Open public features and preview modules awaiting review.</p>
      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {SECTIONS.map(({ title, links }) => (
          <section key={title} className="site-panel p-5">
            <h2 className="font-heading text-lg font-bold">{title}</h2>
            <ul className="mt-3 divide-y divide-surfaceBorder">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-medium hover:text-primaryText hover:underline">
                    {label} <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
