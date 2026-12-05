import Link from "next/link";
import {
  BookOpen,
  FileText,
  FlaskConical,
  FolderOpen,
  ScrollText,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import type { SecondProfessionalSubject } from "../../data/mcq/secondProfessionalBanks";

function SubjectIcon({ id, className }: { id: SecondProfessionalSubject["id"]; className?: string }) {
  return id === "rasa-shastra"
    ? <FlaskConical aria-hidden="true" className={className} />
    : <Stethoscope aria-hidden="true" className={className} />;
}

export function SecondProfessionalSubjectHub({ subject }: { subject: SecondProfessionalSubject }) {
  const base = `/mcq-practice/${subject.id}`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 pb-24 pt-8 text-foreground transition-colors duration-300 md:px-6 md:pt-12">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute right-0 top-0 h-[300px] w-[300px] rounded-full bg-amber-500/10 blur-[120px] md:h-[500px] md:w-[500px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl">
        <Link href="/mcq-practice" className="mb-6 inline-flex rounded-sm border border-surfaceBorder bg-surface/50 px-4 py-2 text-sm font-bold text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:border-amber-500/50 hover:text-amber-700 dark:hover:text-amber-300 md:mb-10">
          Back to Test Series
        </Link>

        <header className="relative mb-12 overflow-hidden rounded-sm border border-surfaceBorder bg-surface/80 p-6 shadow-xl backdrop-blur-md md:mb-16 md:p-12">
          <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl" />
          <SubjectIcon id={subject.id} className="relative z-10 mb-5 h-11 w-11 text-amber-500 md:h-12 md:w-12" />
          <p className="relative z-10 text-sm font-black uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">Second Professional • {subject.subjectCode}</p>
          <h1 className="relative z-10 mt-3 font-heading text-3xl font-black leading-tight drop-shadow-sm md:text-5xl">{subject.title}</h1>
          <p lang="hi" className="relative z-10 mt-2 text-lg font-bold text-foreground/70">{subject.hindiTitle}</p>
          <p className="relative z-10 mt-5 max-w-3xl text-base font-medium leading-relaxed text-foreground/70">{subject.description}</p>
        </header>

        <section aria-labelledby={`${subject.id}-directory-heading`} className="mb-12">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-amber-500/20 bg-amber-500/10">
              <FileText aria-hidden="true" className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <h2 id={`${subject.id}-directory-heading`} className="font-heading text-2xl font-bold md:text-3xl">Subject Directory</h2>
              <p className="mt-1 text-sm font-medium text-foreground/60">Choose a folder before opening an individual test.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Link href={`${base}/chapter-wise`} className="group flex flex-col rounded-sm border border-surfaceBorder bg-surface/40 p-5 backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/50 hover:shadow-xl md:p-6">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-sm border border-emerald-500/20 bg-emerald-500/10">
                <BookOpen aria-hidden="true" className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold">Chapter-wise Practice</h3>
              <p className="mt-2 flex-grow text-sm font-medium leading-relaxed text-foreground/60">Targeted MCQ tests arranged by syllabus topic, with immediate answer feedback.</p>
              <div className="mt-6 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <FolderOpen aria-hidden="true" className="h-4 w-4" /> Open chapter directory
              </div>
            </Link>

            <a href={subject.sourceUrl} target="_blank" rel="noreferrer" className="group flex flex-col rounded-sm border border-surfaceBorder bg-surface/40 p-5 backdrop-blur-sm transition-all duration-300 hover:border-amber-500/50 hover:shadow-xl md:p-6">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-sm border border-amber-500/20 bg-amber-500/10">
                <ScrollText aria-hidden="true" className="h-6 w-6 text-amber-700 dark:text-amber-300" />
              </div>
              <h3 className="text-lg font-bold">Official Curriculum</h3>
              <p className="mt-2 flex-grow text-sm font-medium leading-relaxed text-foreground/60">Review the NCISM curriculum used to define the scope of these practice modules.</p>
              <div className="mt-6 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <FileText aria-hidden="true" className="h-4 w-4" /> View NCISM source
              </div>
            </a>
          </div>
        </section>

        <aside className="rounded-sm border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100">
          <div className="flex items-start gap-3">
            <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h2 className="font-black">Academic safety boundary</h2>
              <p className="mt-1 text-sm leading-relaxed">{subject.safetyNote}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function SecondProfessionalChapterDirectory({ subject }: { subject: SecondProfessionalSubject }) {
  const base = `/mcq-practice/${subject.id}`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 pb-24 pt-8 text-foreground md:px-6 md:pt-12">
      <div className="pointer-events-none absolute right-0 top-0 h-[360px] w-[360px] rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="relative z-10 mx-auto max-w-4xl">
        <Link href={base} className="mb-8 inline-flex rounded-sm border border-surfaceBorder bg-surface/50 px-4 py-2 text-sm font-bold text-foreground/70 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-300">
          Back to {subject.title} Hub
        </Link>

        <header className="mb-10 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-emerald-500/20 bg-emerald-500/10">
            <SubjectIcon id={subject.id} className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h1 className="font-heading text-3xl font-bold md:text-4xl">Chapter-wise Practice</h1>
            <p className="mt-2 text-base font-medium text-foreground/60">{subject.title} • {subject.subjectCode}</p>
          </div>
        </header>

        <div className="space-y-4">
          {subject.chapters.map((chapter) => (
            <Link key={chapter.slug} href={`${base}/chapter-wise/${chapter.slug}`} className="group flex items-center justify-between rounded-sm border border-surfaceBorder bg-surface/40 p-4 backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/50 hover:shadow-lg md:p-6">
              <div className="flex min-w-0 items-center gap-4 pr-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-emerald-500/20 bg-emerald-500/10 transition-colors group-hover:bg-emerald-500/20 md:h-12 md:w-12">
                  <BookOpen aria-hidden="true" className="h-5 w-5 text-emerald-600 dark:text-emerald-400 md:h-6 md:w-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-300 md:text-xl">{chapter.title}</h2>
                  <p className="mt-1 text-sm font-medium text-foreground/60">{chapter.subtitle}</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/70">{chapter.syllabusTopic}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-sm border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm font-bold text-emerald-800 dark:text-emerald-200">Open test</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
