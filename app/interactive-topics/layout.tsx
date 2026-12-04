import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Learning Topics",
  description: "Explore available interactive educational modules.",
};

export default function InteractiveTopicsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
