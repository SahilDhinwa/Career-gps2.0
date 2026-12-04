import type { Metadata } from "next";
import RightsReviewGate from "../../../components/legal/RightsReviewGate";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function ProtectedPracticalLayout({ children: _children }: { children: React.ReactNode }) {
  return <RightsReviewGate title="Practical records library" />;
}
