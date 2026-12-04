import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BAMS Second Professional Hub",
  description: "Study modules for the second BAMS professional curriculum.",
};

export default function BamsHubLayout({ children }: { children: React.ReactNode }) {
  return children;
}
