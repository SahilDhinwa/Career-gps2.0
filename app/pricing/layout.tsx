import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Study Resources",
  description: "Explore the free BAMS Scholar Hub and the introductory Ayurveda Basics lesson.",
  alternates: { canonical: "/pricing" },
  openGraph: { title: "Free Study Resources | ATREYA Med", description: "BAMS study tools and beginner Ayurveda lessons.", url: "/pricing" },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) { return children; }
