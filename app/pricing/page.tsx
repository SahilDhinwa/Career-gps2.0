import Link from "next/link";
import { ArrowRight, BookOpen, Compass } from "lucide-react";

const options = [
  {
    title: "BAMS Scholar Hub",
    description: "Study with the available handwritten notes, practice questions, past papers and practical templates.",
    href: "/bams-scholar",
    action: "Open the BAMS Scholar Hub",
    icon: BookOpen,
  },
  {
    title: "Ayurveda Basics",
    description: "Start with a free English lesson and a short quiz on the three doshas.",
    href: "/atreya/ayurveda-basics",
    action: "Start the free lesson",
    icon: Compass,
  },
] as const;

export default function PricingPage() {
  return (
    <section className="site-container-wide py-12 sm:py-16">
      <h1 className="font-heading text-4xl font-bold">Free study resources</h1>
      <p className="mt-3 max-w-xl text-foreground/75">Explore ATREYA Med at your own pace. The BAMS Scholar Hub and the beginner Ayurveda lesson are free.</p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {options.map(({ title, description, href, action, icon: Icon }) => (
          <article key={href} className="site-panel p-6">
            <Icon size={24} className="mb-4 text-primaryText" aria-hidden="true" />
            <h2 className="font-heading text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-foreground/75">{description}</p>
            <Link href={href} className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-primaryText hover:underline">
              {action} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
      <p className="mt-7 text-sm text-foreground/75">Already have a digital pass? <Link href="/profile" className="font-semibold text-primaryText underline">View your pass and receipts</Link>.</p>
    </section>
  );
}
