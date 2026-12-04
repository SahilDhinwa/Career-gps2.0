import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BAMS MCQ Practice",
  description: "Practice educational BAMS multiple-choice questions by subject.",
};
export default function McqLayout({ children }: { children: React.ReactNode }) { return children; }
