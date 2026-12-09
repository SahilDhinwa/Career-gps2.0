import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BLOG_DESCRIPTION, BLOG_PATH, DINACHARYA_GUIDE } from "../../lib/content/blog";

export const metadata: Metadata = {
  title: "Ayurveda Blog",
  description: BLOG_DESCRIPTION,
  alternates: { canonical: BLOG_PATH },
  openGraph: { type: "website", url: BLOG_PATH, siteName: "ATREYA Med", title: "Ayurveda Blog", description: BLOG_DESCRIPTION },
};

export default function BlogPage() {
  return (
    <div className="site-container py-10 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="font-heading text-4xl font-bold sm:text-6xl">Ayurveda Blog</h1>
        <p className="mt-4 text-base leading-relaxed text-foreground/80 sm:text-lg">
          Plain-English guides to Ayurveda concepts and the tools you can use to study them.
        </p>
      </header>
      <article className="mt-8 grid overflow-hidden rounded-2xl border border-surfaceBorder bg-surface md:grid-cols-2">
        <div className="relative min-h-52 sm:min-h-64">
          <Image src="/atreya-study-hero.webp" alt="" fill loading="eager" sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col items-start justify-center p-6 sm:p-9 lg:p-12">
          <h2 className="text-balance font-heading text-2xl font-bold sm:text-3xl">{DINACHARYA_GUIDE.title}</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-foreground/80">{DINACHARYA_GUIDE.description}</p>
          <Link href={DINACHARYA_GUIDE.path} className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-primaryText underline underline-offset-4">
            Read the Dinacharya guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}
