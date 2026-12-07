import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { canPreviewAsAdmin } from "../../lib/auth/admin";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ExperimentalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (process.env.ENABLE_EXPERIMENTAL_LAB !== "true" && !(await canPreviewAsAdmin())) {
    notFound();
  }

  return children;
}
