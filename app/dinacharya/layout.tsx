import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dinacharya Planner",
  description: "Plan your daily routine, track activities and study the classical Ayurvedic references.",
  alternates: { canonical: "/dinacharya" },
};

export default function DinacharyaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
