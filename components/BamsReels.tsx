import { Film } from "lucide-react";

type BamsProf = "prof-1" | "prof-2" | "prof-3";

type Props = {
  prof: BamsProf;
};

const PROF_LABELS: Record<BamsProf, string> = {
  "prof-1": "1st Professional",
  "prof-2": "2nd Professional",
  "prof-3": "3rd / Final Professional",
};

/**
 * Reels remain unavailable until each video has a rights record and a clinical
 * review. Keeping this as a server-rendered placeholder also prevents public
 * pages from loading Firebase/Firestore merely to discover an empty catalog.
 */
export default function BamsReels({ prof }: Props) {
  return (
    <section className="relative z-10 mt-20 md:mt-28" aria-labelledby={`reels-${prof}`}>
      <div className="mb-8 md:mb-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-warning-text">
          <Film className="h-4 w-4" aria-hidden="true" />
          BAMS Micro-Learning
        </div>

        <h2 id={`reels-${prof}`} className="font-heading text-3xl font-bold text-foreground md:text-4xl">
          Learning reels under review
        </h2>

        <p className="mt-3 max-w-2xl text-sm font-medium text-foreground/70 md:text-base">
          Videos for {PROF_LABELS[prof]} will appear only after content-rights
          verification and clinical review are complete.
        </p>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-surface/80 p-8 text-center">
        <Film className="mx-auto mb-3 h-9 w-9 text-warning-text" aria-hidden="true" />
        <p className="font-semibold text-foreground">No reviewed reels are published</p>
        <p className="mt-2 text-sm text-foreground/60">
          This catalog is intentionally unavailable rather than serving unverified material.
        </p>
      </div>
    </section>
  );
}
