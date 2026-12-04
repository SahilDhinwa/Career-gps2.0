import UnavailableModulePage from "../../../components/UnavailableModulePage";

export default async function ScholarshipRoadmap({ params }: { params: Promise<{ program: string }> }) {
  const { program } = await params;
  return <UnavailableModulePage title={`${program.replaceAll("-", " ")} roadmap is under review`} returnTo="/" />;
}
