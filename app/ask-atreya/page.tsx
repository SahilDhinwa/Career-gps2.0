import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AskAtreyaChat } from "@/components/ask-atreya/AskAtreyaChat";
import { ASK_ATREYA_PATH } from "@/lib/ask-atreya/contract";
import { getStudyTopicForPath } from "@/lib/ask-atreya/guide";

export const metadata: Metadata = {
  title: "Ask Atreya · Ayurveda Study Guide",
  description: "Ask about Ayurveda and BAMS topics and find the notes, quizzes, and sources behind each answer.",
  alternates: { canonical: ASK_ATREYA_PATH },
};

export default async function AskAtreyaPage({ searchParams }: { searchParams: Promise<{ chapter?: string | string[] }> }) {
  const { chapter } = await searchParams;
  const topic = typeof chapter === "string" ? getStudyTopicForPath(chapter) : null;

  return (
    <div data-page-main="" className="min-h-screen bg-[radial-gradient(ellipse_at_65%_0%,#e4ecdc_0%,transparent_70%)] px-4 pb-16 pt-7 text-foreground dark:bg-[radial-gradient(ellipse_at_65%_0%,#24382d_0%,transparent_70%)] sm:px-6 sm:pt-11">
      <div className="mx-auto max-w-4xl">
        <Link href={topic && typeof chapter === "string" ? chapter : "/"} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primaryText hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" /> {topic ? "Back to chapter" : "Home"}
        </Link>
        <header className="mb-6 mt-4">
          <h1 className="font-heading text-4xl font-bold leading-tight tracking-tight sm:text-6xl">Ask Atreya</h1>
          <p className="mt-2 max-w-xl text-base text-foreground/80">Explore Ayurveda and get BAMS study answers with sources you can open.</p>
        </header>
        <AskAtreyaChat key={topic?.id ?? "home"} chapter={topic?.en.title} />
      </div>
    </div>
  );
}
