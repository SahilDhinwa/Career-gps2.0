"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Box, X } from "lucide-react";

const POSTER = "/maharishi-atreya-hero.webp";
const MODEL = "/maharishi-atreya-bust.glb";
const DESCRIPTION = "Bronze bust of Maharishi Atreya with a long sculpted beard, on a dark stone plinth";

type View = "still" | "loading" | "model" | "unavailable";

export default function AtreyaSculptureHero() {
  const [view, setView] = useState<View>("still");
  const mount = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const isOpen = view === "loading" || view === "model";

  useEffect(() => {
    const host = mount.current;
    if (!isOpen || !host) return;

    let closed = false;
    let element: HTMLElement | undefined;
    const timeout = window.setTimeout(showStill, 25_000);

    function showStill() {
      if (closed) return;
      closed = true;
      window.clearTimeout(timeout);
      element?.remove();
      setView("unavailable");
    }

    async function openModel(container: HTMLDivElement) {
      try {
        await import("@google/model-viewer/lib/model-viewer.js");
        if (closed) return;

        const viewer = document.createElement("model-viewer");
        element = viewer;
        viewer.className = "h-full w-full";
        viewer.alt = DESCRIPTION;
        viewer.cameraControls = true;
        viewer.cameraOrbit = "0deg 83deg auto";
        viewer.interpolationDecay = 220;
        viewer.disableZoom = true;
        viewer.disablePan = true;
        viewer.setAttribute("touch-action", "pan-y");
        viewer.setAttribute("interaction-prompt", "none");
        viewer.setAttribute("reveal", "manual");

        // Replace the default pan marker so it cannot intercept a drag at the center.
        const panTarget = document.createElement("span");
        panTarget.slot = "pan-target";
        panTarget.hidden = true;
        viewer.appendChild(panTarget);

        viewer.addEventListener("error", showStill, { once: true });
        viewer.addEventListener("load", () => {
          if (closed) return;
          window.clearTimeout(timeout);
          viewer.jumpCameraToGoal();
          setView("model");

          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            window.requestAnimationFrame(() => {
              if (!closed) viewer.cameraOrbit = "12deg 83deg auto";
            });
          }
        }, { once: true });

        viewer.src = MODEL;
        container.appendChild(viewer);
        viewer.dismissPoster();
      } catch {
        showStill();
      }
    }

    void openModel(host);

    return () => {
      closed = true;
      window.clearTimeout(timeout);
      element?.remove();
    };
  }, [isOpen]);

  const buttonLabel = view === "model" ? "View still" : view === "loading" ? "Cancel 3D" : view === "unavailable" ? "Retry 3D" : "Explore in 3D";
  const message = view === "loading" ? "Loading the sculpture…" : view === "model" ? "Drag or use the arrow keys to turn" : view === "unavailable" ? "3D is unavailable. The still is shown." : "";

  return (
    <figure
      className="min-w-0"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          setView("still");
          toggle.current?.focus();
        }
      }}
    >
      <div className="relative isolate aspect-[1.08] max-h-[21rem] overflow-hidden rounded-[clamp(1.15rem,2.5vw,1.75rem)] bg-[#17291c] md:max-h-none">
        <Image
          src={POSTER}
          alt={view === "model" ? "" : DESCRIPTION}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1344px) 540px, (min-width: 768px) 42vw, 94vw"
          className={`object-cover object-[center_43%] ${view === "model" ? "invisible" : ""}`}
        />

        <button
          ref={toggle}
          type="button"
          aria-expanded={isOpen}
          aria-controls="atreya-sculpture-viewer"
          className="absolute bottom-3 right-3 z-10 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-[#101b13] px-3.5 text-sm font-bold text-white transition-colors hover:bg-[#263e2c] focus-visible:outline-white sm:bottom-4 sm:right-4"
          onClick={() => setView(isOpen ? "still" : "loading")}
        >
          {isOpen ? <X size={16} aria-hidden="true" /> : <Box size={16} aria-hidden="true" />}
          {buttonLabel}
        </button>

        <div
          id="atreya-sculpture-viewer"
          ref={mount}
          aria-hidden={view !== "model"}
          className={`absolute inset-0 ${view === "model" ? "bg-[radial-gradient(ellipse_at_top,#314c34,#111c14_78%)]" : "pointer-events-none invisible"}`}
        />
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-xs leading-snug">
        <span className="font-semibold text-primaryText">Maharishi Atreya <span className="font-normal">· Artistic interpretation</span></span>
        <span role="status" className="text-[#495d50] dark:text-[#bfcec4]">{message}</span>
      </figcaption>
    </figure>
  );
}
