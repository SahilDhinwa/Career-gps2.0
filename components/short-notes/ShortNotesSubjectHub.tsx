import Link from "next/link";
import { BookOpen, FileText } from "lucide-react";
import { HandwrittenCanvas, HandwrittenTitle } from "@/components/HandwrittenCanvas";
import { NCard, NText } from "@/components/NoteElements";

export type ShortNoteChapterLink = {
  title: string;
  subtitle: string;
  href: string;
  paper: string;
};

type ShortNotesSubjectHubProps = {
  title: string;
  hindiTitle: string;
  subjectCode: string;
  description: string;
  sourceUrl: string;
  chapters: readonly ShortNoteChapterLink[];
};

export function ShortNotesSubjectHub({
  title,
  hindiTitle,
  subjectCode,
  description,
  sourceUrl,
  chapters,
}: ShortNotesSubjectHubProps) {
  return (
    <HandwrittenCanvas>
      <nav aria-label="Breadcrumb" className="mb-8 pt-2">
        <Link href="/short-notes" className="inline-flex rounded-lg border border-[var(--theme-border)]/50 bg-[var(--theme-accent-bg)]/70 px-4 py-2 font-sans text-base font-bold text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]">
          Back to Quick Revision Hub
        </Link>
      </nav>

      <HandwrittenTitle badge={<>{subjectCode}<br /><span className="text-[var(--theme-accent)]">Chapter Hub</span></>}>
        {title}
      </HandwrittenTitle>
      <p lang="hi" className="mx-auto -mt-5 text-center text-xl font-bold text-[var(--theme-text)] opacity-75">{hindiTitle}</p>
      <NText className="mx-auto mb-10 mt-5 block max-w-3xl text-center text-lg font-medium">{description}</NText>

      <section aria-labelledby={`${subjectCode}-chapters`} className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center gap-3 border-b-2 border-dashed border-[var(--theme-border)] pb-3">
          <BookOpen aria-hidden="true" className="h-6 w-6 text-[var(--theme-accent)]" />
          <h2 id={`${subjectCode}-chapters`} className="text-2xl font-bold text-[var(--theme-text)]">Exam-focused chapters</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {chapters.map((chapter) => (
            <Link key={chapter.href} href={chapter.href} className="group block transition-transform hover:-translate-y-1">
              <NCard className="h-full transition-colors group-hover:border-[var(--theme-accent)]">
                <span className="font-sans text-sm font-black uppercase tracking-wider text-[var(--theme-accent)]">{chapter.paper}</span>
                <h3 className="mt-2 text-xl font-bold text-[var(--theme-text)]">{chapter.title}</h3>
                <p className="mt-2 font-sans text-base font-medium leading-relaxed text-[var(--theme-text)] opacity-70">{chapter.subtitle}</p>
                <span className="mt-5 inline-flex font-sans text-base font-bold text-[var(--theme-accent)]">Open handwritten notes</span>
              </NCard>
            </Link>
          ))}
        </div>
      </section>

      <aside className="mx-auto mt-10 max-w-5xl">
        <NCard title="Curriculum reference">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <NText>Chapter selection is mapped to the current NCISM subject curriculum and prioritised for university-answer revision.</NText>
            <a href={sourceUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[var(--theme-accent)] px-4 py-2 font-sans text-base font-bold text-[var(--theme-accent)] hover:bg-[var(--theme-accent)] hover:text-white">
              <FileText aria-hidden="true" className="h-5 w-5" /> View curriculum
            </a>
          </div>
        </NCard>
      </aside>
    </HandwrittenCanvas>
  );
}
