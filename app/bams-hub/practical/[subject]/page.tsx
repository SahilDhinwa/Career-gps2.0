import UnavailableModulePage from "../../../../components/UnavailableModulePage";

export default async function PracticalSubject({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  return <UnavailableModulePage title={`${subject.replaceAll("-", " ")} practicals are coming soon`} returnTo="/bams-hub/practical" />;
}
