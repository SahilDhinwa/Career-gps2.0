import type { Metadata } from "next";
import RightsReviewGate from "../../components/legal/RightsReviewGate";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function EBooksRightsLayout({ children: _children }: { children: React.ReactNode }) {
  return <RightsReviewGate title="E-book library" />;
}
