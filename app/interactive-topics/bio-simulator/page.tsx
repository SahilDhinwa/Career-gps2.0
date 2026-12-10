import type { Metadata } from "next";
import { BioTwinSimulator } from "@/components/interactive-topics/BioTwinSimulator";
import { BIO_SIMULATOR_DESCRIPTION, BIO_SIMULATOR_PATH, BIO_SIMULATOR_TITLE } from "@/lib/content/bio-simulator";

export const metadata: Metadata = {
  title: BIO_SIMULATOR_TITLE,
  description: BIO_SIMULATOR_DESCRIPTION,
  alternates: { canonical: BIO_SIMULATOR_PATH },
};

export default function BioSimulatorPage() {
  return <BioTwinSimulator />;
}
