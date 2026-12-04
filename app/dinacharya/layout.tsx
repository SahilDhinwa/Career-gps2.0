import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dinacharya Learning Guide",
  description: "An educational daily-routine learning and checklist tool.",
};

export default function DinacharyaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
