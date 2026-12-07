import { notFound } from "next/navigation";
import QuizPlayer from "@/components/quiz/QuizPlayer";
import { getChapterPracticeSet, getSecondProfessionalSubject } from "@/data/mcq/secondProfessionalBanks";

export function generateStaticParams() {
  return getSecondProfessionalSubject("roga-nidana").chapters.map(({ slug }) => ({ chapter: slug }));
}

export default async function RogaNidanaChapterPractice({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const practiceSet = getChapterPracticeSet("roga-nidana", chapter);
  if (!practiceSet) notFound();

  return (
    <QuizPlayer
      id={`roga-nidana-${practiceSet.slug}`}
      title={practiceSet.title}
      questions={practiceSet.questions}
      showAnswerDetails
      backHref="/mcq-practice/roga-nidana/paper-1/chapter-wise"
    />
  );
}
