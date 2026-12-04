import type { Metadata } from "next";
import { Cinzel, DM_Sans, Noto_Sans_Devanagari, Syne } from "next/font/google";
import "./globals.css";

import AnalyticsTracker from "../components/AnalyticsTracker";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ThemeProvider } from "../components/ThemeProvider";
import { SessionSummaryProvider } from "../context/SessionContext";
import BatcaveBackground from "../components/BatcaveBackground";
import RenewalNotice from "../components/RenewalNotice";

const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://atreya-med.vercel.app");

const brandFont = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const headingFont = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const devanagariFont = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "ATREYA Med", template: "%s | ATREYA Med" },
  description: "BAMS study tools, quizzes and educational Ayurveda resources.",
  applicationName: "ATREYA Med",
  openGraph: {
    type: "website",
    siteName: "ATREYA Med",
    title: "ATREYA Med",
    description: "BAMS study tools, quizzes and educational Ayurveda resources.",
    url: siteUrl,
  },
  twitter: {
    card: "summary",
    title: "ATREYA Med",
    description: "BAMS study tools, quizzes and educational Ayurveda resources.",
  },
  verification: {
    google: "google5d6579aa2a41b08f.html",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  name: "ATREYA Med",
                  url: siteUrl.toString(),
                  description: "BAMS study tools, quizzes and educational Ayurveda resources.",
                },
                {
                  "@type": "Organization",
                  name: "ATREYA Med",
                  url: siteUrl.toString(),
                  email: "ayuratreyamed@gmail.com",
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: "Chomu",
                    addressRegion: "Rajasthan",
                    postalCode: "303702",
                    addressCountry: "IN",
                  },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className={`${brandFont.variable} ${headingFont.variable} ${bodyFont.variable} ${devanagariFont.variable} font-body antialiased`}>
        <a
          href="#main-content"
          className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-background px-4 py-3 font-bold text-foreground shadow-xl focus:not-sr-only focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          themes={["light", "dark", "batman"]}
        >
          <BatcaveBackground />

          <SessionSummaryProvider>
            <AnalyticsTracker />
            <Navbar />
            <RenewalNotice />
            <main id="main-content" tabIndex={-1} className="min-h-screen bg-background text-foreground transition-colors duration-300 focus:outline-none">
              {children}
            </main>
            <Footer />
          </SessionSummaryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
