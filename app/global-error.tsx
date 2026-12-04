"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-white p-6 text-center text-zinc-950">
        <main>
          <p className="font-bold text-emerald-800">ATREYA Med</p>
          <h1 className="mt-3 text-3xl font-extrabold">The application needs to recover</h1>
          <p className="mt-3 text-zinc-600">No payment or account action was repeated. Try reloading the application.</p>
          <button type="button" onClick={reset} className="mt-6 rounded-lg bg-emerald-900 px-5 py-3 font-bold text-white">Try again</button>
        </main>
      </body>
    </html>
  );
}
