import Link from "next/link";
import { Construction } from "lucide-react";

export default function UnavailableModulePage({
  title,
  returnTo,
}: {
  title: string;
  returnTo: string;
}) {
  return (
    <div data-page-main="" className="min-h-[70vh] bg-background px-6 py-20 text-foreground">
      <section className="mx-auto max-w-xl rounded-2xl border border-surfaceBorder bg-surface p-8 text-center">
        <Construction className="mx-auto mb-5 h-10 w-10 text-amber-500" aria-hidden="true" />
        <h1 className="font-heading text-3xl font-bold">{title}</h1>
        <p className="mt-4 text-foreground/70">This module is planned but not yet published. It is not counted as active content.</p>
        <Link href={returnTo} className="mt-7 inline-flex font-bold text-primary">Return to available modules</Link>
      </section>
    </div>
  );
}
