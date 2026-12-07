"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, BookOpen, Download } from "lucide-react";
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
      <div className="site-container-wide py-[clamp(2rem,4.5vw,4rem)]">
        <header className="mb-8 sm:mb-10">
          <h1 id="ebooks-heading" className="font-heading text-[clamp(2.2rem,5.25vw,4.85rem)] font-bold leading-tight">E-book Library</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/75">
            Choose a book from the shelf to turn its pages, or open and download the original PDF for free.
          </p>
        </header>

        <section aria-labelledby="shelf-heading" className="site-panel mb-10 p-4 sm:mb-12 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 id="shelf-heading" className="flex items-center gap-2 font-heading text-xl font-bold">
              <BookOpen size={20} aria-hidden="true" className="text-primaryText" /> Antique bookshelf
            </h2>
            <p className="text-sm text-foreground/75 lg:hidden">Swipe along the shelf to browse.</p>
          </div>
          <div className={styles.shelf} data-testid="ebook-shelf">
            <ul className={styles.volumes}>
              {SHELF.map(({ label, book, tone }) => (
                <li key={label}>
                  <button type="button" data-tone={tone} className={styles.spine}
                    onClick={(event) => openBook(book, event.currentTarget)}
                    aria-label={`${label} · Open ${book.title} in the reader`}>
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BOOKS.map((book) => (
            <li key={book.id} id={book.id} className="scroll-mt-24">
              <article className="site-panel flex h-full flex-col overflow-hidden">
                <button type="button" data-tone={book.tone} className={styles.cover}
                  aria-label={`Open ${book.title} from its cover`}
                  onClick={(event) => openBook(book, event.currentTarget)}>
                  <Image src={book.cover} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" />
                  <span className={styles.coverTitle}>{book.title}</span>
                </button>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-xs font-semibold text-foreground/70">Free PDF · {book.pages.length} {book.pages.length === 1 ? "page" : "pages"}</p>
                  <h2 className="mt-2 font-heading text-2xl font-bold leading-snug">{book.title}</h2>
                  <p className="mt-1 text-sm font-semibold text-primaryText">{book.subtitle}</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/75">{book.description}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <button type="button" onClick={(event) => openBook(book, event.currentTarget)}
                      aria-label={`Read book ${book.title}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-bold text-white hover:bg-primaryHover">
                      <BookOpen size={16} aria-hidden="true" /> Read book
                    </button>
                    <a href={book.pdf} target="_blank" rel="noopener" aria-label={`Read PDF for ${book.title} (opens in a new tab)`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-surfaceBorder px-3.5 text-sm font-semibold text-primaryText hover:border-primaryText">
                      Read PDF <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                    <a href={book.pdf} download={book.filename} aria-label={`Download ${book.title} PDF`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-surfaceBorder px-3.5 text-sm font-semibold text-primaryText hover:border-primaryText">
                      Download <Download size={16} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      {activeBook && <BookReader key={activeBook.id} book={activeBook} onClose={closeBook} />}
    </section>
  );
}
