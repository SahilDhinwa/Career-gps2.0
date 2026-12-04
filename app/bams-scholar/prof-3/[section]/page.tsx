import { notFound } from "next/navigation";
import UnavailablePillarPage, { isKnownPillar } from "../../../../components/bams/UnavailablePillarPage";

export default async function ProfThreePillar({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isKnownPillar(section)) notFound();
  return <UnavailablePillarPage prof="prof-3" section={section} />;
}
