import type { Metadata } from "next";
import { Kalam } from "next/font/google";

const handwrittenFont = Kalam({
  weight: ["300", "400", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--font-kalam",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BAMS Short Notes",
  description: "Concise educational notes organized by BAMS subject and chapter.",
};

export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return <div className={handwrittenFont.variable}>{children}</div>;
}
