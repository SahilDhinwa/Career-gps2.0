"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ClipboardList, GraduationCap } from "lucide-react";

const MODEL = "/atreya-hero/model.glb";
const STILL = "/atreya-bust-still.webp";
const START_AZIMUTH = 24;
const START_ELEVATION = 87;

const FEATURES = [
  { title: "BAMS Scholar Hub", description: "Browse BAMS subjects", href: "/bams-scholar", icon: GraduationCap, placement: "sm:col-span-2 lg:col-auto lg:left-0 lg:top-[57%]" },
  { title: "Handwritten Notes", description: "Review subject-wise notes", href: "/short-notes", icon: BookOpen, placement: "lg:right-0 lg:top-[35%]" },
  { title: "MCQ Practice", description: "Practise by chapter", href: "/mcq-practice", icon: ClipboardList, placement: "lg:right-0 lg:top-[72%]" },
] as const;

function orbit(azimuth: number, elevation: number) {
  return `${azimuth}deg ${elevation}deg auto`;
}

export default function AtreyaSculptureHero() {
  const scene = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const artwork = scene.current;
    const host = mount.current;
    const desktopMotion = window.matchMedia("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!artwork || !host || !desktopMotion.matches || connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "")) return;

    let stopped = false;
    let pending: number | undefined;
    let deadline: number | undefined;
    let viewer: HTMLElementTagNameMap["model-viewer"] | undefined;
    const initialOrbit = orbit(START_AZIMUTH, START_ELEVATION);

    const followPointer = (event: PointerEvent) => {
      if (!viewer?.loaded || !desktopMotion.matches || event.pointerType !== "mouse") return;
      const bounds = artwork.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      viewer.cameraOrbit = orbit(START_AZIMUTH + x * 10, START_ELEVATION + y * 5);
    };

    function centerModel() {
      if (viewer) viewer.cameraOrbit = initialOrbit;
    }

    function dispose() {
      stopped = true;
      window.clearTimeout(pending);
      window.clearTimeout(deadline);
      artwork?.removeEventListener("pointermove", followPointer);
      artwork?.removeEventListener("pointerleave", centerModel);
      viewer?.remove();
    }

    function showStill() {
      if (stopped) return;
      dispose();
      setRendered(false);
    }

    async function addSculpture(container: HTMLDivElement) {
      deadline = window.setTimeout(showStill, 20_000);
      try {
        await import("@google/model-viewer/lib/model-viewer.js");
        if (stopped || !desktopMotion.matches) return;

        viewer = document.createElement("model-viewer");
        viewer.className = "block h-full w-full";
        viewer.cameraOrbit = initialOrbit;
        viewer.interpolationDecay = 190;
        viewer.exposure = 1.02;
        viewer.setAttribute("interaction-prompt", "none");
        viewer.setAttribute("reveal", "manual");
        viewer.addEventListener("error", showStill, { once: true });
        viewer.addEventListener("load", () => {
          if (stopped) return;
          window.clearTimeout(deadline);
          viewer?.jumpCameraToGoal();
          setRendered(true);
          artwork?.addEventListener("pointermove", followPointer);
          artwork?.addEventListener("pointerleave", centerModel);
        }, { once: true });

        viewer.src = MODEL;
        container.appendChild(viewer);
        viewer.dismissPoster();
      } catch {
        showStill();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      pending = window.setTimeout(() => void addSculpture(host), 1250);
    }, { threshold: 0.15 });
    const watch = () => observer.observe(artwork);
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });

    return () => {
      window.removeEventListener("load", watch);
      observer.disconnect();
      dispose();
    };
  }, []);

  return (
    <div ref={scene} className="relative isolate min-w-0 lg:min-h-[clamp(26rem,41vw,35rem)]">
      <div className="pointer-events-none relative mx-auto h-[clamp(15rem,47vw,23rem)] w-full max-w-[26rem] lg:absolute lg:inset-y-0 lg:left-1/2 lg:h-full lg:w-auto lg:max-w-none lg:-translate-x-1/2 lg:aspect-square">
        <div aria-hidden="true" className="absolute bottom-[4%] left-1/2 h-[8%] w-[42%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,#23382355,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,#050b0788,transparent_70%)]" />
        <div className="absolute inset-y-0 left-1/2 aspect-square h-full -translate-x-1/2">
          <Image
            src={STILL}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 1200px) 540px, (min-width: 1024px) 470px, (min-width: 640px) 370px, 280px"
            className={`object-contain transition-opacity duration-300 ${rendered ? "lg:opacity-0 motion-reduce:!opacity-100" : "opacity-100"}`}
          />
          <div ref={mount} inert aria-hidden="true" className={`absolute inset-0 hidden transition-opacity duration-300 lg:block motion-reduce:!hidden ${rendered ? "opacity-100" : "opacity-0"}`} />
        </div>
      </div>

      <p className="mb-4 text-center text-xs font-medium text-foreground/70 lg:absolute lg:inset-x-0 lg:-bottom-1 lg:mb-0">Maharishi Punarvasu Atreya</p>
      <nav aria-label="Study features" className="relative grid gap-2.5 sm:grid-cols-2 lg:absolute lg:inset-0 lg:block lg:pointer-events-none">
        {FEATURES.map(({ title, description, href, icon: Icon, placement }) => (
          <Link key={href} href={href} className={`group flex min-h-[4.05rem] min-w-0 items-center gap-2.5 rounded-2xl border border-surfaceBorder bg-surface px-3 py-2.5 text-foreground shadow-[0_9px_30px_-15px_rgba(20,43,30,0.5)] transition-colors hover:border-primaryText lg:pointer-events-auto lg:absolute lg:w-[clamp(10rem,15vw,12.75rem)] ${placement}`}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#edf2ea] text-primaryText dark:bg-[#223027]">
              <Icon size={17} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold leading-tight">{title}</span>
              <span className="mt-1 block text-xs leading-tight text-foreground/75">{description}</span>
            </span>
            <ArrowUpRight size={15} className="shrink-0 text-primaryText" aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
