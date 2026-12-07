"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, FileText, RotateCcw, X } from "lucide-react";
import type { Book } from "./books";
import styles from "./library.module.css";

interface ReaderProps {
  book: Book;
  onClose: () => void;
}

interface PageTurn {
  from: number;
  to: number;
  phase: "drag" | "turn" | "return";
}

const TURN_DURATION = 540;
const TURN_EASING = "cubic-bezier(0.3, 0.05, 0.2, 1)";
const rotation = (angle: number) => `rotateY(${angle}deg)`;
const startAngle = (turn: PageTurn) => turn.to > turn.from ? 0 : -180;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const printedPageUrl = (book: Book, page: number) => `/e-books/reader/${book.id}/${page}.webp`;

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
      src={printedPageUrl(book, page)}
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
  const [pageNumber, setPageNumber] = useState(1);
  const [turn, setTurn] = useState<PageTurn | null>(null);
  const [showText, setShowText] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const activeTurn = useRef<PageTurn | null>(null);
  const angle = useRef(0);
  const queuedPage = useRef<number | null>(null);
  const dragStart = useRef<{ x: number; y: number; distance: number } | null>(null);
  const lastSwipe = useRef(0);
  const count = book.pages.length;
  const page = book.pages[pageNumber - 1];
  const turningForward = turn !== null && turn.to > turn.from;
  const leftNumber = (turn ? Math.min(turn.from, turn.to) : pageNumber) - 1;
  const rightNumber = turn && turningForward ? turn.to : pageNumber;

  const showTurn = useCallback((next: PageTurn | null) => {
    activeTurn.current = next;
    setTurn(next);
  }, []);

  useEffect(() => {
    const current = dialog.current;
    if (!current) return;
    const overflow = document.body.style.overflow;
    current.showModal();
    closeButton.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, []);

  useEffect(() => { paper.current?.scrollTo(0, 0); }, [pageNumber, showText]);

  useEffect(() => {
    for (const neighbor of [pageNumber - 1, pageNumber + 1]) {
      if (neighbor < 1 || neighbor > count) continue;
      const image = new window.Image();
      image.src = printedPageUrl(book, neighbor);
    }
  }, [book, count, pageNumber]);

  useLayoutEffect(() => {
    const sheet = leaf.current;
    if (!turn || !sheet) return;
    const start = angle.current;
    sheet.style.transform = rotation(start);
    if (turn.phase === "drag") return;

    const hinge = startAngle(turn);
    const end = turn.phase === "return" ? hinge : -180 - hinge;
    const finish = () => {
      if (activeTurn.current !== turn) return;

      const displayed = turn.phase === "return" ? turn.from : turn.to;
      const queued = queuedPage.current;
      queuedPage.current = null;
      if (queued !== null && queued !== displayed && !reducedMotion()) {
        const next: PageTurn = { from: displayed, to: queued, phase: "turn" };
        angle.current = startAngle(next);
        setPageNumber(displayed);
        showTurn(next);
      } else {
        setPageNumber(queued ?? displayed);
        showTurn(null);
      }
    };

    if (reducedMotion() || typeof sheet.animate !== "function" || start === end) {
      queueMicrotask(finish);
      return;
    }

    const fullTurn = turn.phase === "turn" && start === hinge;
    const duration = fullTurn ? TURN_DURATION : Math.max(120, Math.abs(end - start) / 180 * TURN_DURATION);
    const animation = sheet.animate([{ transform: rotation(start) }, { transform: rotation(end) }], {
      duration,
      easing: TURN_EASING,
      fill: "forwards",
    });
    animation.onfinish = finish;
    return () => animation.cancel();
  }, [showTurn, turn]);

  function move(step: number) {
    const current = activeTurn.current;
    if (current?.phase === "drag") return;
    const from = current?.phase === "turn" ? current.to : pageNumber;
    const to = from + step;
    if (to < 1 || to > count) return;
    if (current) {
      queuedPage.current = to;
    } else if (showText || reducedMotion()) {
      setPageNumber(to);
    } else {
      const next: PageTurn = { from, to, phase: "turn" };
      angle.current = startAngle(next);
      showTurn(next);
    }
  }

  function startDrag(x: number, y: number, width: number) {
    if (!activeTurn.current) dragStart.current = { x, y, distance: Math.min(260, width * 0.72) };
  }

  function trackDrag(x: number, y: number) {
    const start = dragStart.current;
    if (!start || reducedMotion()) return;
    const horizontal = x - start.x;
    const vertical = y - start.y;
    if (!activeTurn.current) {
      if (Math.abs(vertical) > 10 && Math.abs(vertical) > Math.abs(horizontal)) {
        dragStart.current = null;
        return;
      }
      const to = pageNumber + (horizontal < 0 ? 1 : -1);
      if (Math.abs(horizontal) < 8 || Math.abs(horizontal) < Math.abs(vertical) * 1.3 || to < 1 || to > count) return;
      showTurn({ from: pageNumber, to, phase: "drag" });
    }
    const current = activeTurn.current;
    if (current?.phase !== "drag") return;
    const hinge = startAngle(current);
    const travel = current.to > current.from ? -horizontal : horizontal;
    const progress = Math.max(0, Math.min(175 / 180, travel / start.distance));
    angle.current = hinge + (-180 - 2 * hinge) * progress;
    if (leaf.current) leaf.current.style.transform = rotation(angle.current);
  }

  function endDrag(x?: number, y?: number) {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start) return;
    const horizontal = x === undefined ? 0 : x - start.x;
    const vertical = y === undefined ? 0 : y - start.y;
    const swiped = Math.abs(horizontal) >= 42 && Math.abs(horizontal) >= Math.abs(vertical) * 1.3;
    const step = horizontal < 0 ? 1 : -1;
    const current = activeTurn.current;
    if (current?.phase === "drag") {
      lastSwipe.current = Date.now();
      showTurn({ ...current, phase: swiped && current.to === current.from + step ? "turn" : "return" });
    } else if (swiped) {
      lastSwipe.current = Date.now();
      move(step);
    }
  }

  function clearTurn() {
    dragStart.current = null;
    queuedPage.current = null;
    showTurn(null);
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
            <p className="text-sm text-[#efdbb7]" role="status">Page {pageNumber} of {count}</p>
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
                  startDrag(event.clientX, event.clientY, event.currentTarget.clientWidth);
                }
              }}
              onPointerMove={(event) => {
                if (event.pointerType !== "touch") trackDrag(event.clientX, event.clientY);
              }}
              onPointerLeave={(event) => { if (event.pointerType !== "touch") endDrag(); }}
              onPointerCancel={(event) => { if (event.pointerType !== "touch") endDrag(); }}
              onPointerUp={(event) => {
                if (event.pointerType !== "touch") endDrag(event.clientX, event.clientY);
              }}
              onTouchStart={(event) => {
                const touch = event.touches[0];
                if (event.touches.length === 1) startDrag(touch.clientX, touch.clientY, event.currentTarget.clientWidth);
                else endDrag();
              }}
              onTouchMove={(event) => {
                const touch = event.touches[0];
                if (event.touches.length === 1) trackDrag(touch.clientX, touch.clientY);
              }}
              onTouchCancel={() => endDrag()}
              onTouchEnd={(event) => {
                const touch = event.changedTouches[0];
                if (touch) endDrag(touch.clientX, touch.clientY);
              }}
            >
              <div className={styles.leftPage} aria-hidden="true">
                {leftNumber === 0 ? (
                  <div className={styles.frontPage}>
                    <Image src={book.cover} alt="" fill sizes="420px" draggable={false} />
                    <span>{book.title}</span>
                  </div>
                ) : <PrintedPage book={book} page={leftNumber} />}
              </div>
              <div className={styles.rightPage} aria-hidden={turn !== null}>
                <PrintedPage book={book} page={rightNumber} />
              </div>
              {turn && (
                <div ref={leaf} className={styles.turningLeaf} data-testid="turning-leaf" data-phase={turn.phase} aria-hidden="true">
                  <div className={`${styles.leafFace} ${styles.frontFace}`} data-testid="leaf-front">
                    <PrintedPage book={book} page={Math.min(turn.from, turn.to)} />
                  </div>
                  <div className={`${styles.leafFace} ${styles.backFace}`} data-testid="leaf-back">
                    <div className={styles.desktopBack}><PrintedPage book={book} page={Math.min(turn.from, turn.to)} /></div>
                    <div className={styles.mobileBack}><PrintedPage book={book} page={Math.max(turn.from, turn.to)} /></div>
                  </div>
                </div>
              )}
              {pageNumber > 1 && <button type="button" className={styles.leftEdge} aria-label="Turn to the previous page" onClick={() => {
                if (Date.now() - lastSwipe.current > 250) move(-1);
              }} />}
              {pageNumber < count && <button type="button" className={styles.rightEdge} aria-label="Turn to the next page" onClick={() => {
                if (Date.now() - lastSwipe.current > 250) move(1);
              }} />}
            </div>
          )}
          {!showText && page.text && <p className="sr-only">{page.text}</p>}
        </div>

        <footer className={styles.toolbar}>
          <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
            <ReaderControl className={readerButton} disabled={pageNumber === 1} onAction={() => move(-1)}>
              <ChevronLeft size={16} aria-hidden="true" /> Previous
            </ReaderControl>
            <ReaderControl className={readerButton} disabled={pageNumber === 1} onAction={() => {
              clearTurn();
              setPageNumber(1);
            }}>
              <RotateCcw size={15} aria-hidden="true" /> Page 1
            </ReaderControl>
            <ReaderControl className={`${readerButton} bg-[#e8c98c] !text-[#281a0d] hover:!bg-[#f9dfae]`}
              disabled={pageNumber === count} onAction={() => move(1)}>
              Next <ChevronRight size={16} aria-hidden="true" />
            </ReaderControl>
          </div>
          <ReaderControl className={readerButton} onAction={() => {
            const current = activeTurn.current;
            if (current?.phase === "turn") setPageNumber(queuedPage.current ?? current.to);
            clearTurn();
            setShowText((value) => !value);
          }}>
            {showText ? "Show printed page" : "Show page text"}
          </ReaderControl>
        </footer>
      </div>
    </dialog>
  );
}
