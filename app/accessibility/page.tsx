import type { Metadata } from "next";
import Link from "next/link";
import { MERCHANT_INFO } from "../../lib/legal/merchant";

export const metadata: Metadata = { title: "Accessibility Statement", description: "ATREYA Med accessibility commitments and support contact.", alternates: { canonical: "/accessibility" } };

export default function AccessibilityPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-6 py-16">
      <h1 className="text-4xl font-extrabold">Accessibility Statement</h1>
      <p className="text-sm text-foreground/65">Last reviewed: 2 December 2026</p>
      <p>ATREYA Med aims to meet WCAG 2.2 Level AA for core learning, account, and purchase journeys.</p>
      <section><h2 className="text-xl font-bold">Measures implemented</h2><p className="mt-2 text-foreground/75">Keyboard navigation, visible focus, semantic landmarks, reduced-motion support, responsive layouts, accessible form status, and automated axe checks are included in release validation.</p></section>
      <section><h2 className="text-xl font-bold">Known limitations</h2><p className="mt-2 text-foreground/75">Rights-suspended e-book and 3D modules are unavailable while replacement experiences and content provenance are reviewed. Clinical modules are also suspended pending professional review.</p></section>
      <section><h2 className="text-xl font-bold">Feedback</h2><p className="mt-2 text-foreground/75">Report a barrier at <a className="text-primaryText underline" href={`mailto:${MERCHANT_INFO.email}`}>{MERCHANT_INFO.email}</a>. Include the page, assistive technology, and the problem encountered. We aim to acknowledge reports within three business days.</p></section>
      <Link href="/" className="inline-block rounded-lg border border-surfaceBorder px-4 py-2 font-bold">Return home</Link>
    </article>
  );
}
