import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import LearningVideos from "@/components/LearningVideos";
import { AYURVEDA_BASICS_PATH } from "@/lib/analytics/ayurveda-basics";
import {
  AYURVEDA_HISTORY_DESCRIPTION,
  AYURVEDA_HISTORY_PATH,
  AYURVEDA_HISTORY_TITLE,
  HISTORY_CHAPTERS,
  MANUSCRIPT,
} from "@/lib/content/ayurveda-history";
import styles from "./history.module.css";

export const metadata: Metadata = {
  title: AYURVEDA_HISTORY_TITLE,
  description: AYURVEDA_HISTORY_DESCRIPTION,
  alternates: { canonical: AYURVEDA_HISTORY_PATH },
  openGraph: {
    type: "article",
    siteName: "ATREYA Med",
    title: AYURVEDA_HISTORY_TITLE,
    description: AYURVEDA_HISTORY_DESCRIPTION,
    url: AYURVEDA_HISTORY_PATH,
    images: [{ url: MANUSCRIPT.src, width: MANUSCRIPT.width, height: MANUSCRIPT.height, alt: MANUSCRIPT.alt }],
  },
};

export default function AyurvedaHistoryPage() {
  return (
    <article className={styles.history} data-page-main="">
      <header className={styles.hero}>
        <div className="site-container-wide">
          <Link href="/atreya" className={styles.back}>
            <ArrowLeft size={17} aria-hidden="true" /> Global Hub
          </Link>
          <div className={styles.heroGrid}>
            <div className={styles.intro}>
              <h1>History of <em>Ayurveda</em></h1>
              <p>Before Ayurveda reached printed books and screens, its ideas traveled through lessons, handwritten manuscripts, and generations of readers. Follow that journey from the classical texts to the collections we can explore today.</p>
              <a href="#origins" className={styles.primary}>
                Explore the timeline <ArrowDown size={18} aria-hidden="true" />
              </a>
            </div>
            <figure className={styles.figure}>
              <div className={styles.artwork}>
                <Image
                  src={MANUSCRIPT.src}
                  width={MANUSCRIPT.width}
                  height={MANUSCRIPT.height}
                  alt={MANUSCRIPT.alt}
                  sizes="(min-width: 1230px) 580px, (min-width: 900px) 48vw, 92vw"
                  preload
                />
              </div>
              <figcaption>
                <span><i>Sushruta Samhita</i> palm leaves from Nepal. LACMA dates the text to the 12th–13th centuries and the illustrations to the 18th–19th centuries.</span>
                <a href={MANUSCRIPT.catalogUrl}>LACMA collection <ArrowUpRight size={14} aria-hidden="true" /></a>
              </figcaption>
            </figure>
          </div>
        </div>
      </header>

      <div className={styles.navigation}>
        <nav aria-label="History page sections" className="site-container-wide">
          {HISTORY_CHAPTERS.map(({ id, nav }) => <a key={id} href={`#${id}`}>{nav}</a>)}
          <a href="#history-videos">Videos</a>
        </nav>
      </div>

      <div className="site-container-wide">
        <ol className={styles.timeline} aria-label="Ayurveda history timeline">
          {HISTORY_CHAPTERS.map((chapter) => (
            <li className={styles.entry} id={chapter.id} key={chapter.id}>
              <p className={styles.period}>{chapter.period}</p>
              <div>
                <h2>{chapter.title}</h2>
                <p className={styles.reading}>{chapter.description}</p>
                {"texts" in chapter && (
                  <dl className={styles.books}>
                    {chapter.texts.map(({ title, focus, description, href }) => (
                      <div key={title}>
                        <dt>{title}</dt>
                        <dd className={styles.bookFocus}>{focus}</dd>
                        <dd className={styles.bookDescription}>{description}</dd>
                        <dd><a href={href} className={styles.sourceLink}>Source <span className="sr-only"> for {title}</span> <ArrowUpRight size={15} aria-hidden="true" /></a></dd>
                      </div>
                    ))}
                  </dl>
                )}
                <a className={styles.sourceLink} href={chapter.source.href}>
                  {chapter.source.title} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ol>

        <section id="history-videos" aria-labelledby="history-videos-title" className={styles.videos}>
          <h2 id="history-videos-title">Watch the history</h2>
          <LearningVideos placement="ayurveda-history" emptyMessage="No videos have been published for this guide yet." />
        </section>

        <section aria-labelledby="history-next-title" className={styles.next}>
          <div>
            <h2 id="history-next-title"><BookOpen size={22} aria-hidden="true" /> Continue with Ayurveda Basics</h2>
            <p>Learn how Ayurveda uses Vata, Pitta, and Kapha to describe patterns in everyday life.</p>
          </div>
          <Link href={AYURVEDA_BASICS_PATH} className={styles.primary}>
            Start the free lesson <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </article>
  );
}
