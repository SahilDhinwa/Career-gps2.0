import type { ReactNode } from "react";
import Link from "next/link";
import { HandwrittenCanvas, HandwrittenTitle } from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";
import type { ShortNoteChapter } from "@/data/shortNotesChapters";
import { ASK_ATREYA_PATH } from "@/lib/ask-atreya/contract";
import { getStudyTopicForPath } from "@/lib/ask-atreya/guide";

type ExamNotePageProps = {
  subject: string;
  subjectCode: string;
  chapter: ShortNoteChapter;
  hindiTitle?: string;
  backHref: string;
  sourceUrl: string;
  examTargets: readonly string[];
  safetyNote?: string;
  children: ReactNode;
};

export function ExamNotePage({
  subject,
  subjectCode,
  chapter,
  hindiTitle,
  backHref,
  sourceUrl,
  examTargets,
  safetyNote,
  children,
}: ExamNotePageProps) {
  return (
    <HandwrittenCanvas>
      <nav aria-label="Chapter navigation" className="mb-8 flex flex-wrap gap-2 pt-2">
        <Link href={backHref} className="inline-flex rounded-lg border border-[var(--theme-border)]/50 bg-[var(--theme-accent-bg)]/70 px-4 py-2 font-sans text-base font-bold text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]">
          Back to {subject} chapters
        </Link>
        {getStudyTopicForPath(chapter.href) && (
          <Link href={{ pathname: ASK_ATREYA_PATH, query: { chapter: chapter.href } }}
            className="inline-flex items-center rounded-lg border border-[var(--theme-border)]/50 px-4 py-2 font-sans text-base font-bold text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)]">
            Ask about this chapter
          </Link>
        )}
      </nav>

      <HandwrittenTitle badge={<>{subjectCode}<br /><NAccent>High Yield</NAccent></>}>
        Chapter {chapter.number} · {chapter.title}
      </HandwrittenTitle>
      {hindiTitle && <p lang="hi" className="mx-auto -mt-5 mb-10 max-w-3xl text-center text-xl font-bold text-[var(--theme-text)] opacity-75">{hindiTitle}</p>}

      <NCard title="Exam answer targets" className="mx-auto mb-8 max-w-5xl">
        <NList className="list-disc">
          {examTargets.map((target) => <li key={target}>{target}</li>)}
        </NList>
      </NCard>

      <article className="mx-auto max-w-5xl space-y-8">
        {children}
      </article>

      <aside className="mx-auto mt-10 max-w-5xl">
        <NCard title="Source and scope">
          <NText className="block">
            Independently prepared revision notes mapped to the published NCISM curriculum. They are not an NCISM publication and should be read with the prescribed classical texts and your university guidance.
          </NText>
          {safetyNote && <NText className="block font-bold">{safetyNote}</NText>}
          <a href={sourceUrl} target="_blank" rel="noreferrer" className="inline-flex rounded-lg border border-[var(--theme-accent)] px-4 py-2 font-sans text-base font-bold text-[var(--theme-accent)] transition-colors hover:bg-[var(--theme-accent)] hover:text-white">
            Open the NCISM curriculum
          </a>
        </NCard>
      </aside>
    </HandwrittenCanvas>
  );
}
