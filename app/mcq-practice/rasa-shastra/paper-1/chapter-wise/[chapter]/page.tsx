import { notFound } from "next/navigation";
import QuizPlayer from "@/components/quiz/QuizPlayer";
import { getChapterPracticeSet, getSecondProfessionalSubject } from "@/data/mcq/secondProfessionalBanks";

export function generateStaticParams() {
  return getSecondProfessionalSubject("rasa-shastra").chapters.map(({ slug }) => ({ chapter: slug }));
}

export default async function RasaShastraChapterPractice({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const practiceSet = getChapterPracticeSet("rasa-shastra", chapter);
  if (!practiceSet) notFound();

  return (
    <QuizPlayer
      id={`rasa-shastra-${practiceSet.slug}`}
      title={practiceSet.title}
      questions={practiceSet.questions}
      showAnswerDetails
      backHref="/mcq-practice/rasa-shastra/paper-1/chapter-wise"
    />
  );
}
