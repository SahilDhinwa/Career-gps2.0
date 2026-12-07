import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { canPreviewAsAdmin } from "../../lib/auth/admin";
import {
  CLINICAL_REVIEWS,
  isClinicallyApproved,
  type ClinicalModuleId,
} from "../../lib/clinical/review-status";

export default async function ClinicalReviewGate({
  moduleId,
  children,
}: {
  moduleId: ClinicalModuleId;
  children: React.ReactNode;
}) {
  if (isClinicallyApproved(moduleId)) return children;
  const review = CLINICAL_REVIEWS[moduleId];
  if (await canPreviewAsAdmin()) {
    return (
      <>
        <aside aria-label="Clinical review status" className="border-b border-amber-500/40 bg-amber-500/10 py-3 text-sm">
          <div className="site-container-wide flex flex-wrap items-center justify-between gap-2">
            <p><strong>Admin preview.</strong> Pending clinical review. For editorial review only.</p>
            <Link href="/admin/explore" className="font-bold underline">Back to site explorer</Link>
          </div>
        </aside>
        {children}
      </>
    );
  }

  return (
    <div data-page-main="" className="min-h-[70vh] bg-background px-6 py-20 text-foreground">
      <section className="mx-auto max-w-2xl rounded-2xl border border-amber-500/40 bg-amber-500/10 p-8">
        <AlertTriangle className="mb-5 h-10 w-10 text-amber-500" aria-hidden="true" />
        <h1 className="font-heading text-3xl font-bold">Module under clinical review</h1>
        <p className="mt-4 leading-7 text-foreground/80">
          This module is temporarily unavailable because its health instructions and evidence context have not yet been approved by a qualified clinician. Do not use cached or copied material from this module for diagnosis, treatment, or emergency decisions.
        </p>
        <p className="mt-4 text-sm text-foreground/65">
          Review state: {review.status}. Evidence version: {review.evidenceVersion}.
        </p>
        <p className="mt-4 text-sm font-semibold">
          For urgent symptoms or a medical emergency, contact local emergency services or a licensed healthcare professional.
        </p>
        <Link href="/atreya" className="mt-7 inline-flex items-center gap-2 font-bold text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Return to ATREYA
        </Link>
      </section>
    </div>
  );
}
