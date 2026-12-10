import Link from "next/link";
import { ArrowLeft, ChevronDown, Sun } from "lucide-react";
import styles from "../global-hub.module.css";

const PILLAR_NAV = [
  { slug: "science-vault", label: "01. Beyond the Spa" },
  { slug: "diagnostics", label: "02. Prakriti Lab" },
  { slug: "gut-brain-pharmacology", label: "03. Gut-Brain & Herbs" },
  { slug: "gateway-curriculum", label: "04. Gateway Course" },
  { slug: "global-symposium", label: "05. 8 Specialties & Symposium" },
];

export default function PillarTopNav({ activeSlug }: { activeSlug: string }) {
  const pillarLinks = PILLAR_NAV.map(({ slug, label }) => (
    <li key={slug}>
      <Link
        href={`/atreya/${slug}`}
        aria-current={activeSlug === slug ? "page" : undefined}
        className={styles.moduleNavLink}
      >
        {label}
      </Link>
    </li>
  ));

  return (
    <nav aria-label="Global Hub modules" className={styles.navigation}>
      <div className="site-container-wide py-1">
        <div className="flex flex-wrap gap-x-5">
          <Link href="/atreya" className={styles.utilityLink}>
            <ArrowLeft size={16} className="shrink-0" aria-hidden="true" /> Command Center
          </Link>
          <Link href="/dinacharya" className={styles.utilityLink}>
            <Sun size={16} className="shrink-0" aria-hidden="true" /> Daily Routine (Dinacharya)
          </Link>
        </div>
        <details className={`${styles.moduleMenu} border-t border-surfaceBorder lg:hidden`}>
          <summary>5 Clinical Pillars <ChevronDown size={17} aria-hidden="true" /></summary>
          <ul className="grid gap-1 pb-2 sm:grid-cols-2">{pillarLinks}</ul>
        </details>
        <ul className="hidden flex-wrap gap-1 border-t border-surfaceBorder py-1 lg:flex">{pillarLinks}</ul>
      </div>
    </nav>
  );
}
