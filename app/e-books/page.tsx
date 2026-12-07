"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { BookOpen, Download, FileText, ShieldCheck, Sparkles } from "lucide-react";
import { BookReader } from "./BookReader";
import { BOOKS, SHELF, type Book } from "./books";
import styles from "./library.module.css";

export default function EBooksPage() {
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const readerTrigger = useRef<HTMLButtonElement>(null);

  function openBook(book: Book, trigger: HTMLButtonElement) {
    readerTrigger.current = trigger;
    setActiveBook(book);
  }

  function closeBook() {
    setActiveBook(null);
    window.requestAnimationFrame(() => readerTrigger.current?.focus());
  }

  return (
    <section aria-labelledby="ebooks-heading" className={styles.library}>
      <div className={styles.glass} aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>

      <div className="relative z-10 px-4 py-12 md:px-6 md:py-16">
        <div className={styles.frame}>
          <header className="mb-10 md:mb-14">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-surfaceBorder bg-surface/80 px-4 py-2 text-sm font-bold text-primaryText shadow-sm backdrop-blur-sm">
              <Sparkles size={16} aria-hidden="true" className="text-warningText" /> ATREYA Med &amp; Veblen Good Library
            </p>
            <h1 id="ebooks-heading" className={styles.title}>
              Exclusive <span className="bg-gradient-to-r from-primaryText to-successText bg-clip-text text-transparent">Vault Editions</span>
            </h1>
            <p className="max-w-2xl rounded-lg bg-surface/40 p-2 text-base font-medium text-foreground/75 backdrop-blur-[2px] md:text-lg">
              Tap an antique leather volume to read in the 3D page-turner, or open and download the original PDFs below for free.
            </p>
          </header>

          <section aria-labelledby="shelf-heading" className="relative mb-16 overflow-hidden rounded-sm border border-surfaceBorder bg-surface/60 px-4 py-8 shadow-2xl backdrop-blur-md sm:px-8 md:mb-24">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-3/4 -translate-x-1/2 rounded-full bg-warning/10 blur-3xl" aria-hidden="true" />
            <div className="relative mb-6 flex flex-wrap items-center justify-between gap-2 px-2">
              <h2 id="shelf-heading" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-warningText">
                <BookOpen size={16} aria-hidden="true" /> Interactive 3D Vault Shelf
              </h2>
              <p className="text-xs font-medium text-foreground/70">Select a spine to open its book. <span className="lg:hidden">Swipe to browse.</span></p>
            </div>

            <div className={styles.bookcase}>
              <div className={styles.shelf} data-testid="ebook-shelf">
                <ul className={styles.volumes}>
                  {SHELF.map(({ label, volume, book, tone }) => (
                    <li key={label}>
                      <button type="button" data-tone={tone} data-volume={volume} className={styles.spine}
                        onClick={(event) => openBook(book, event.currentTarget)}
                        aria-describedby={`${book.id}-reader-description`}>
                        <span aria-hidden="true" className={styles.spineTrimming}>
                          <span className={styles.goldRule} />
                          <span className={styles.filigree} />
                          <span className={styles.rib} />
                        </span>
                        <span className={styles.spineTitle}>{label}</span>
                        <span aria-hidden="true" className={styles.spineTrimming}>
                          <span className={styles.rib} />
                          <span className={styles.filigree} />
                          <span className={styles.rib} />
                        </span>
                        <span className={styles.volumeMark} aria-hidden="true">
                          VOL. {volume}
                          <span className={styles.readMark}>READ</span>
                        </span>
                        <span aria-hidden="true" className={styles.spineTrimming}>
                          <span className={styles.rib} />
                          <span className={styles.filigree} />
                          <span className={styles.goldRule} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={styles.plank} aria-hidden="true" />
          </section>

          <ul aria-label="Individual e-books" className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-2">
            {BOOKS.map((book) => (
              <li key={book.id} id={book.id} className="min-w-0 scroll-mt-24">
                <span id={`${book.id}-reader-description`} className="sr-only">Opens {book.title} in the page-turn reader.</span>
                <article id={`card-${book.id}`} className="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-sm border border-surfaceBorder bg-surface/80 shadow-xl backdrop-blur-md transition-shadow hover:shadow-2xl sm:flex-row">
                  <button type="button" data-tone={book.tone} className={styles.cover}
                    aria-describedby={`${book.id}-reader-description`}
                    onClick={(event) => openBook(book, event.currentTarget)}>
                    <span className={styles.coverArt}>
                      <Image src={book.cover} alt="" fill sizes="(min-width: 1024px) 190px, 220px" />
                      <span className={styles.coverImprint} aria-hidden="true">Veblen Good Exclusive</span>
                      <span className={styles.coverHeading}>
                        <span className="font-heading font-bold leading-tight">{book.coverTitle}</span>
                        <span className={styles.coverSubtitle} aria-hidden="true">{book.coverSubtitle}</span>
                      </span>
                      <span className={styles.coverCredit} aria-hidden="true">
                        {book.author && <span>A Guide for the Real World</span>}
                        <strong>{book.author ?? book.edition}</strong>
                      </span>
                    </span>
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col p-6 md:p-8">
                    <p className="mb-2 w-fit rounded-sm bg-warning/10 px-2 py-1 text-xs font-bold uppercase tracking-wider text-warningText">{book.edition}</p>
                    <h2 className="mb-1 font-heading text-xl font-bold text-foreground md:text-2xl">{book.title}</h2>
                    {book.author && <p className="mb-2 text-xs font-medium text-foreground/70 md:text-sm">By <span className="font-bold text-primaryText">{book.author}</span></p>}
                    <p className="mb-4 text-sm font-medium text-primaryText">{book.subtitle}</p>
                    <p className="mb-8 flex-grow text-sm leading-relaxed text-foreground/75">{book.description}</p>

                    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                      <span className="font-heading text-3xl font-bold text-successText">FREE</span>
                      <span className="mb-1 rounded-sm border border-success/20 bg-success/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-successText">
                        {book.pages.length} {book.pages.length === 1 ? "page" : "pages"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button type="button" onClick={(event) => openBook(book, event.currentTarget)}
                        aria-label={`Read in 3D Book · ${book.title}`}
                        className="inline-flex min-h-11 flex-1 basis-36 items-center justify-center gap-2 rounded-sm bg-primary px-3 py-3 text-sm font-bold text-white shadow-md hover:bg-primaryHover">
                        <BookOpen size={16} aria-hidden="true" className="shrink-0" /> Read in 3D Book
                      </button>
                      <a href={book.pdf} target="_blank" rel="noopener" aria-label={`Open PDF for ${book.title} (opens in a new tab)`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-surfaceBorder bg-surface px-3 py-3 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-foreground/5">
                        <FileText size={16} aria-hidden="true" className="text-warningText" /> Open PDF
                      </a>
                      <a href={book.pdf} download={book.filename} aria-label={`Download ${book.title} PDF`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-xs font-bold text-primaryText hover:bg-primary/10">
                        <Download size={16} aria-hidden="true" /> Download
                      </a>
                    </div>

                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-foreground/70">
                      <ShieldCheck size={16} aria-hidden="true" className="shrink-0 text-successText" /> Complete original edition included
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {activeBook && <BookReader key={activeBook.id} book={activeBook} onClose={closeBook} />}
    </section>
  );
}
