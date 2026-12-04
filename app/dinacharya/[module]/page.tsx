import UnavailableModulePage from "../../../components/UnavailableModulePage";

export default async function DinacharyaModule({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  return <UnavailableModulePage title={`${module.replaceAll("-", " ")} is coming soon`} returnTo="/dinacharya" />;
}
