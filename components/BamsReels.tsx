import { Film } from "lucide-react";
import type { VideoPlacement } from "@/lib/cms/video";
import LearningVideos from "./LearningVideos";

export default function BamsReels({ prof }: { prof: Exclude<VideoPlacement, "ayurveda-history"> }) {
  return (
    <section className="relative z-10 mt-20 md:mt-28" aria-labelledby={`reels-${prof}`}>
      <h2 id={`reels-${prof}`} className="mb-5 flex items-center gap-3 font-heading text-3xl font-bold text-foreground md:text-4xl">
        <Film className="h-6 w-6 shrink-0 text-warning-text" aria-hidden="true" />
        BAMS learning videos
      </h2>
      <LearningVideos placement={prof} emptyMessage="No reviewed videos have been published for this year yet." />
    </section>
  );
}
