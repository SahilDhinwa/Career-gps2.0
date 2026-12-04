import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BAMS Short Notes",
  description: "Concise educational notes organized by BAMS subject and chapter.",
};
export default function NotesLayout({ children }: { children: React.ReactNode }) { return children; }
