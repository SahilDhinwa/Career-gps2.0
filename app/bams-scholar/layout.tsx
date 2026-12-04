import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BAMS Scholar Hub",
  description: "Navigate BAMS professional subjects, study modules and revision resources.",
};
export default function BamsScholarLayout({ children }: { children: React.ReactNode }) { return children; }
