import type { Metadata } from "next";
import ClinicalReviewGate from "../../../components/clinical/ClinicalReviewGate";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DiagnosticsLayout({ children }: { children: React.ReactNode }) {
  return <ClinicalReviewGate moduleId="diagnostics">{children}</ClinicalReviewGate>;
}
