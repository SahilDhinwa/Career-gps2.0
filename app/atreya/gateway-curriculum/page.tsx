import type { Metadata } from "next";
import ClinicalReviewGate from "../../../components/clinical/ClinicalReviewGate";
import GatewayCurriculumView from "./view";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <ClinicalReviewGate moduleId="gateway-curriculum"><GatewayCurriculumView /></ClinicalReviewGate>;
}
