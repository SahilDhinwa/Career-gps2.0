import UnavailableModulePage from "../../../../components/UnavailableModulePage";

export default async function AgadSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return <UnavailableModulePage title={`${section.replaceAll("-", " ")} is coming soon`} returnTo="/mcq-practice/agad-tantra" />;
}
