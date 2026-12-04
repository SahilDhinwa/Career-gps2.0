import UnavailableModulePage from "../../../../../components/UnavailableModulePage";

export default async function VimanaChapter({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  return <UnavailableModulePage title={`${chapter.replaceAll("-", " ")} is still a draft`} returnTo="/short-notes/charaka-samhita/vimana" />;
}
