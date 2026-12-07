import { notFound, permanentRedirect } from "next/navigation";
import { getChapterPracticeSet, getSecondProfessionalSubject } from "@/data/mcq/secondProfessionalBanks";

export function generateStaticParams() {
  return getSecondProfessionalSubject("roga-nidana").chapters.map(({ slug }) => ({ chapter: slug }));
}

export default async function LegacyChapterPractice({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const practiceSet = getChapterPracticeSet("roga-nidana", chapter);
  if (!practiceSet) notFound();

  permanentRedirect(`/mcq-practice/roga-nidana/paper-1/chapter-wise/${practiceSet.slug}`);
}
