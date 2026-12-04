"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Page failure:", error); }, [error]);
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-primaryText">ATREYA Med</p>
      <h1 className="mt-3 text-3xl font-extrabold">This page could not be loaded</h1>
      <p className="mt-3 text-foreground/70">Your account and progress are safe. Retry now or return to the home page.</p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="rounded-xl bg-primary px-5 py-3 font-bold text-white">Try again</button>
        <Link href="/" className="rounded-xl border border-surfaceBorder px-5 py-3 font-bold">Home</Link>
      </div>
      {error.digest && <p className="mt-6 font-mono text-xs text-foreground/50">Reference: {error.digest}</p>}
    </section>
  );
}
