import Link from "next/link";
import { BookOpen, FlaskConical, ShieldAlert, Stethoscope } from "lucide-react";
import type { SecondProfessionalSubject } from "../../data/mcq/secondProfessionalBanks";

function SubjectIcon({ id, className }: { id: SecondProfessionalSubject["id"]; className?: string }) {
  return id === "rasa-shastra"
    ? <FlaskConical aria-hidden="true" className={className} />
    : <Stethoscope aria-hidden="true" className={className} />;
}

export function SecondProfessionalSubjectHub({ subject }: { subject: SecondProfessionalSubject }) {
  const base = `/mcq-practice/${subject.id}`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 pb-24 pt-8 text-foreground md:px-6 md:pt-12">
      <div className="pointer-events-none absolute right-0 top-0 h-[440px] w-[440px] rounded-full bg-amber-500/10 blur-[120px]" />
      <div className="relative z-10 mx-auto max-w-5xl">
        <Link href="/mcq-practice" className="mb-8 inline-flex rounded-lg border border-surfaceBorder bg-surface/60 px-4 py-2 text-sm font-bold text-foreground/70 hover:border-amber-500/50 hover:text-amber-600">
          Back to Test Series
        </Link>

        <header className="relative mb-10 overflow-hidden rounded-2xl border border-surfaceBorder bg-surface/85 p-7 shadow-xl md:p-12">
          <SubjectIcon id={subject.id} className="mb-5 h-12 w-12 text-amber-500" />
          <p className="text-sm font-black uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">Second Professional • {subject.subjectCode}</p>
          <h1 className="mt-3 font-heading text-3xl font-black md:text-5xl">{subject.title}</h1>
          <p lang="hi" className="mt-2 text-lg font-bold text-foreground/65">{subject.hindiTitle}</p>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-foreground/70">{subject.description}</p>
        </header>

        <section aria-labelledby={`${subject.id}-practice-heading`}>
          <h2 id={`${subject.id}-practice-heading`} className="font-heading text-2xl font-black md:text-3xl">Chapter-wise practice</h2>
          <p className="mt-2 text-base text-foreground/65">New syllabus-mapped chapters with immediate answer feedback and saved completion progress.</p>
          <Link href={`${base}/chapter-wise`} className="mt-4 inline-flex rounded-lg border border-emerald-600 px-4 py-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">Browse chapter directory</Link>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {subject.chapters.map((chapter) => (
              <Link key={chapter.slug} href={`${base}/chapter-wise/${chapter.slug}`} className="group rounded-2xl border border-surfaceBorder bg-surface/70 p-6 shadow-sm transition hover:border-emerald-500/60 hover:shadow-lg">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10">
                  <BookOpen aria-hidden="true" className="h-5 w-5 text-emerald-600" />
                </div>
                <h3 className="mt-5 text-lg font-black group-hover:text-emerald-600">{chapter.title}</h3>
                <p className="mt-2 text-sm font-semibold text-foreground/55">{chapter.subtitle}</p>
                <p className="mt-4 text-sm leading-relaxed text-foreground/65">{chapter.syllabusTopic}</p>
                <span className="mt-6 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Start chapter</span>
              </Link>
            ))}
          </div>
        </section>

        <aside className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100">
          <div className="flex items-start gap-3">
            <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h2 className="font-black">Academic safety boundary</h2>
              <p className="mt-1 text-sm leading-relaxed">{subject.safetyNote}</p>
              <a href={subject.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-bold underline">View the official NCISM curriculum source</a>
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
    <div className="min-h-screen bg-background px-4 pb-24 pt-8 text-foreground md:px-6 md:pt-12">
      <div className="mx-auto max-w-4xl">
        <Link href={base} className="mb-8 inline-flex rounded-lg border border-surfaceBorder px-4 py-2 text-sm font-bold text-foreground/70 hover:border-emerald-500/50">
          Back to {subject.title}
        </Link>
        <div className="flex items-start gap-4">
          <SubjectIcon id={subject.id} className="mt-1 h-9 w-9 shrink-0 text-emerald-600" />
          <div>
            <h1 className="font-heading text-3xl font-black md:text-4xl">Chapter-wise practice</h1>
            <p className="mt-2 text-base text-foreground/65">{subject.title} • {subject.subjectCode}</p>
          </div>
        </div>

        <div className="mt-9 space-y-4">
          {subject.chapters.map((chapter) => (
            <Link key={chapter.slug} href={`${base}/chapter-wise/${chapter.slug}`} className="group flex flex-col gap-4 rounded-2xl border border-surfaceBorder bg-surface/60 p-5 transition hover:border-emerald-500/60 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-black group-hover:text-emerald-600">{chapter.title}</h2>
                <p className="mt-1 text-sm font-semibold text-foreground/55">{chapter.subtitle}</p>
                <p className="mt-3 text-sm text-foreground/65">{chapter.syllabusTopic}</p>
              </div>
              <span className="inline-flex shrink-0 self-start rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white sm:self-center">Open practice</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
