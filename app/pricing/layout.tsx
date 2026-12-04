import type { Metadata } from "next";
import { AuthProvider } from "../../context/AuthContext";

export const metadata: Metadata = {
  title: "Pro Pass Pricing",
  description: "Compare 30, 180 and 365-day ATREYA Med Pro access passes.",
  alternates: { canonical: "/pricing" },
  openGraph: { title: "ATREYA Med Pro Passes", description: "Duration-based access with the same Pro feature set.", url: "/pricing" },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) { return <AuthProvider>{children}</AuthProvider>; }
