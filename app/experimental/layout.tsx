import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function ExperimentalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (process.env.ENABLE_EXPERIMENTAL_LAB !== "true") {
    notFound();
  }

  return children;
}
