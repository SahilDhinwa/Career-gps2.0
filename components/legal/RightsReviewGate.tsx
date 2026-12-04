import Link from "next/link";
import { FileWarning } from "lucide-react";

export default function RightsReviewGate({ title }: { title: string }) {
  return (
    <div data-page-main="" className="min-h-[70vh] bg-background px-6 py-20 text-foreground">
      <section className="mx-auto max-w-2xl rounded-2xl border border-surfaceBorder bg-surface p-8">
        <FileWarning className="mb-5 h-10 w-10 text-amber-500" aria-hidden="true" />
        <h1 className="font-heading text-3xl font-bold">{title} is under rights review</h1>
        <p className="mt-4 leading-7 text-foreground/75">
          This resource is temporarily unavailable while ownership, license and redistribution permission are verified. It will not be distributed or sold without documented approval.
        </p>
        <Link href="/" className="mt-7 inline-flex font-bold text-primary">Return home</Link>
      </section>
    </div>
  );
}
