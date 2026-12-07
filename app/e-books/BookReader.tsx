"use client";

import { useEffect, useRef, useState, type ComponentPropsWithRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, FileText, RotateCcw, X } from "lucide-react";
import type { Book } from "./books";
import styles from "./library.module.css";

interface ReaderProps {
  book: Book;
  onClose: () => void;
}

const readerButton = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-[#b99a66]/50 px-2.5 text-sm font-semibold hover:bg-white/10 disabled:opacity-50 sm:px-3";

function ReaderControl({ onAction, ...props }: ComponentPropsWithRef<"button"> & { onAction: () => void }) {
  const touch = useRef<{ x: number; y: number } | null>(null);
  const handledTouch = useRef(false);

  return (
    <button type="button" {...props}
      onPointerDown={(event) => {
        handledTouch.current = false;
        touch.current = event.pointerType === "touch" && event.isPrimary
          ? { x: event.clientX, y: event.clientY }
          : null;
      }}
      onPointerCancel={() => { touch.current = null; }}
      onPointerUp={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start || event.currentTarget.disabled || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;
        // Mobile browsers can drop the click following a swipe. Count the tap once here.
        handledTouch.current = true;
        onAction();
      }}
      onClick={(event) => {
        if (!handledTouch.current || event.detail === 0) onAction();
        handledTouch.current = false;
      }}
    />
  );
}

function PrintedPage({ book, page }: { book: Book; page: number }) {
  const { width, height, text } = book.pages[page - 1];
  return (
    <Image
      src={`/e-books/reader/${book.id}/${page}.webp`}
      width={width}
      height={height}
      style={{ aspectRatio: `${width} / ${height}` }}
      unoptimized
      alt={text ? "" : `Illustrated original page of ${book.title}`}
      draggable={false}
      className={styles.printedPage}
    />
  );
}

export function BookReader({ book, onClose }: ReaderProps) {
  const [view, setView] = useState({ page: 1, direction: "" });
  const [showText, setShowText] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const lastSwipe = useRef(0);
  const count = book.pages.length;
  const page = book.pages[view.page - 1];

  useEffect(() => {
    const current = dialog.current;
    if (!current) return;
    const overflow = document.body.style.overflow;
    current.showModal();
    closeButton.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, []);

  useEffect(() => { paper.current?.scrollTo(0, 0); }, [view.page, showText]);

  function move(step: number) {
    setView((current) => ({
      page: Math.max(1, Math.min(count, current.page + step)),
      direction: step > 0 ? "next" : "previous",
    }));
  }

  function endSwipe(clientX: number, clientY: number) {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start || showText) return;
    const x = clientX - start.x;
    const y = clientY - start.y;
    if (Math.abs(x) < 42 || Math.abs(x) < Math.abs(y) * 1.3) return;
    lastSwipe.current = Date.now();
    move(x < 0 ? 1 : -1);
  }

  return (
    <dialog ref={dialog} aria-labelledby="reader-title" className={styles.reader}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className={styles.readerShell}>
        <header className={styles.toolbar}>
          <div className="min-w-0">
            <h2 id="reader-title" className="font-heading text-base font-bold sm:text-lg">{book.title}</h2>
            <p className="text-sm text-[#efdbb7]" role="status">Page {view.page} of {count}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <a href={book.pdf} target="_blank" rel="noopener" aria-label="PDF opens in a new tab" className={readerButton}>
              <FileText size={16} aria-hidden="true" /> PDF
            </a>
            <ReaderControl ref={closeButton} onAction={() => dialog.current?.close()} className={readerButton}>
              <X size={16} aria-hidden="true" /> Close
            </ReaderControl>
          </div>
        </header>

        <div ref={paper} className={styles.readerContent}>
          {showText ? (
            <div className={styles.pageText}>{page.text || "This page is an illustration. Open the printed page or original PDF to view it."}</div>
          ) : (
            <div
              className={styles.spread}
              data-testid="reader-pages"
              onPointerDown={(event) => {
                if (event.pointerType !== "touch" && event.isPrimary && event.button === 0) {
                  dragStart.current = { x: event.clientX, y: event.clientY };
                }
              }}
              onPointerCancel={() => { dragStart.current = null; }}
              onPointerUp={(event) => {
                if (event.pointerType !== "touch") endSwipe(event.clientX, event.clientY);
              }}
              onTouchStart={(event) => {
                const touch = event.touches[0];
                dragStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
              }}
              onTouchCancel={() => { dragStart.current = null; }}
              onTouchEnd={(event) => {
                const touch = event.changedTouches[0];
                if (touch) endSwipe(touch.clientX, touch.clientY);
              }}
            >
              <div className={styles.leftPage} aria-hidden="true">
                {view.page === 1 ? (
                  <div className={styles.frontPage}>
                    <Image src={book.cover} alt="" fill sizes="420px" draggable={false} />
                    <span>{book.title}</span>
                  </div>
                ) : <PrintedPage book={book} page={view.page - 1} />}
              </div>
              <div key={view.page} className={styles.rightPage} data-turn={view.direction}>
                <PrintedPage book={book} page={view.page} />
              </div>
              {view.page > 1 && <button type="button" className={styles.leftEdge} aria-label="Turn to the previous page" onClick={() => {
                if (Date.now() - lastSwipe.current > 250) move(-1);
              }} />}
              {view.page < count && <button type="button" className={styles.rightEdge} aria-label="Turn to the next page" onClick={() => {
                if (Date.now() - lastSwipe.current > 250) move(1);
              }} />}
            </div>
          )}
          {!showText && page.text && <p className="sr-only">{page.text}</p>}
        </div>

        <footer className={styles.toolbar}>
          <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
            <ReaderControl className={readerButton} disabled={view.page === 1} onAction={() => move(-1)}>
              <ChevronLeft size={16} aria-hidden="true" /> Previous
            </ReaderControl>
            <ReaderControl className={readerButton} disabled={view.page === 1} onAction={() => setView({ page: 1, direction: "previous" })}>
              <RotateCcw size={15} aria-hidden="true" /> Page 1
            </ReaderControl>
            <ReaderControl className={`${readerButton} bg-[#e8c98c] !text-[#281a0d] hover:!bg-[#f9dfae]`}
              disabled={view.page === count} onAction={() => move(1)}>
              Next <ChevronRight size={16} aria-hidden="true" />
            </ReaderControl>
          </div>
          <ReaderControl className={readerButton} onAction={() => setShowText((value) => !value)}>
            {showText ? "Show printed page" : "Show page text"}
          </ReaderControl>
        </footer>
      </div>
    </dialog>
  );
}
