import UnavailableModulePage from "../../../../components/UnavailableModulePage";

export default async function CharakaSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return <UnavailableModulePage title={`${section.replaceAll("-", " ")} notes are coming soon`} returnTo="/short-notes/charaka-samhita" />;
}
