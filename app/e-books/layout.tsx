import type { Metadata } from "next";

const title = "E-book Library";
const description = "Read and download free PDFs from the ATREYA Med e-book collection.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/e-books" },
  openGraph: { title, description, url: "/e-books" },
};

export default function EBooksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
