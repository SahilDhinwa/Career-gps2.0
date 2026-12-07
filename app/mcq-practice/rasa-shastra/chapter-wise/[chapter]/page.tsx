import { notFound, permanentRedirect } from "next/navigation";
import { getChapterPracticeSet, getSecondProfessionalSubject } from "@/data/mcq/secondProfessionalBanks";

export function generateStaticParams() {
  return getSecondProfessionalSubject("rasa-shastra").chapters.map(({ slug }) => ({ chapter: slug }));
}

export default async function LegacyChapterPractice({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const practiceSet = getChapterPracticeSet("rasa-shastra", chapter);
  if (!practiceSet) notFound();

  permanentRedirect(`/mcq-practice/rasa-shastra/paper-1/chapter-wise/${practiceSet.slug}`);
}
