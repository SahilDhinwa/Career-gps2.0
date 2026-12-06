"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Pause,
  Play,
} from "lucide-react";

const MODEL = "/atreya-hero/model.glb";
const STILL = "/atreya-bust-still.webp";
const START_AZIMUTH = 24;
const START_ELEVATION = 87;

// 1 full revolution every 18 seconds (calm, readable pace)
const ORBIT_SPEED_RAD_PER_SEC = (Math.PI * 2) / 18;
// Starts with BAMS Scholar Hub front-center (90 deg)
const INITIAL_ORBIT_ANGLE = Math.PI / 2;

const FEATURES = [
  {
    title: "BAMS Scholar Hub",
    description: "Browse BAMS subjects",
    href: "/bams-scholar",
    icon: GraduationCap,
  },
  {
    title: "Handwritten Notes",
    description: "Review subject-wise notes",
    href: "/short-notes",
    icon: BookOpen,
  },
  {
    title: "MCQ Practice",
    description: "Practise by chapter",
    href: "/mcq-practice",
    icon: ClipboardList,
  },
] as const;

function orbit(azimuth: number, elevation: number) {
  return `${azimuth}deg ${elevation}deg auto`;
}

export default function AtreyaSculptureHero() {
  const scene = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const angleRef = useRef(INITIAL_ORBIT_ANGLE);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const manualPauseRef = useRef(false);
  const speedFactorRef = useRef(1);

  const [rendered, setRendered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // 1. Existing 3D Sculpture <model-viewer> Loader & Pointer-Tracking
  useEffect(() => {
    const artwork = scene.current;
    const host = mount.current;
    const desktopMotion = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (
      !artwork ||
      !host ||
      !desktopMotion.matches ||
      connection?.saveData ||
      /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "")
    ) {
      return;
    }

    let stopped = false;
    let pending: number | undefined;
    let deadline: number | undefined;
    let viewer: HTMLElementTagNameMap["model-viewer"] | undefined;
    const initialOrbit = orbit(START_AZIMUTH, START_ELEVATION);

    const followPointer = (event: PointerEvent) => {
      if (
        !viewer?.loaded ||
        !desktopMotion.matches ||
        event.pointerType !== "mouse"
      ) {
        return;
      }
      const bounds = artwork.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      viewer.cameraOrbit = orbit(
        START_AZIMUTH + x * 10,
        START_ELEVATION + y * 5
      );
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
        viewer.addEventListener(
          "load",
          () => {
            if (stopped) return;
            window.clearTimeout(deadline);
            viewer?.jumpCameraToGoal();
            setRendered(true);
            artwork?.addEventListener("pointermove", followPointer);
            artwork?.addEventListener("pointerleave", centerModel);
          },
          { once: true }
        );

        viewer.src = MODEL;
        container.appendChild(viewer);
        viewer.dismissPoster();
      } catch {
        showStill();
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        pending = window.setTimeout(() => void addSculpture(host), 1250);
      },
      { threshold: 0.15 }
    );

    const watch = () => observer.observe(artwork);
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });

    return () => {
      window.removeEventListener("load", watch);
      observer.disconnect();
      dispose();
    };
  }, []);

  // 2. 3D Elliptical Card Orbit Around the Sculpture (Mobile + Desktop)
  useEffect(() => {
    const container = scene.current;
    if (!container) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let rafId = 0;
    let lastTimestamp = performance.now();

    const applyCardPositions = (baseAngle: number) => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      const sampleCard = cardRefs.current[0];
      const cardWidth = sampleCard?.offsetWidth || (width < 640 ? 156 : 196);

      // Dynamically fit orbit inside container so cards never clip on mobile
      const maxSafeRadiusX = Math.max(
        56,
        width / 2 - (cardWidth * 1.05) / 2 - 4
      );
      const radiusX = Math.min(maxSafeRadiusX, 235);
      const radiusY = Math.max(
        28,
        Math.min(height * 0.155, radiusX * 0.38, 74)
      );

      for (let index = 0; index < FEATURES.length; index++) {
        const card = cardRefs.current[index];
        if (!card) continue;

        const theta = baseAngle + (index * Math.PI * 2) / FEATURES.length;
        const x = Math.cos(theta) * radiusX;
        const y = Math.sin(theta) * radiusY;

        // depth: -1 (farthest behind sculpture) -> +1 (closest in front)
        const depth = Math.sin(theta);
        const normalizedDepth = (depth + 1) / 2;

        const scale = 0.84 + normalizedDepth * 0.21;
        const opacity = 0.72 + normalizedDepth * 0.28;

        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(
          2
        )}px), calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = depth >= -0.05 ? "30" : "10";
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      const shouldHold =
        reducedMotionQuery.matches ||
        manualPauseRef.current ||
        hoveredRef.current ||
        focusedRef.current ||
        document.hidden;

      const targetFactor = shouldHold ? 0 : 1;
      // Gentle ease-in / ease-out on hover or pause
      speedFactorRef.current +=
        (targetFactor - speedFactorRef.current) * Math.min(1, dt * 7);

      if (speedFactorRef.current > 0.002) {
        angleRef.current =
          (angleRef.current +
            ORBIT_SPEED_RAD_PER_SEC * dt * speedFactorRef.current) %
          (Math.PI * 2);
      }

      applyCardPositions(angleRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    // Place cards immediately before the first animated frame
    applyCardPositions(angleRef.current);
    rafId = window.requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(() => {
      applyCardPositions(angleRef.current);
    });
    resizeObserver.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const toggleManualPause = () => {
    const next = !manualPauseRef.current;
    manualPauseRef.current = next;
    setIsPaused(next);
  };

  return (
    <div
      ref={scene}
      className="relative isolate min-h-[21.5rem] min-w-0 sm:min-h-[25.5rem] lg:min-h-[clamp(26rem,41vw,35rem)]"
    >
      {/* Subtle Elliptical Orbit Track Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60%] z-[5] h-[28%] w-[82%] max-w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-dashed border-primaryText/20"
      />

      {/* Central Sculpture Layer (z-20 so back-arc cards pass behind & front-arc pass in front) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-7 top-0 z-20 mx-auto aspect-square h-[calc(100%-1.75rem)] max-w-full lg:bottom-4 lg:h-[calc(100%-1rem)]">
        <div
          aria-hidden="true"
          className="absolute bottom-[4%] left-1/2 h-[8%] w-[44%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,#23382355,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,#050b0788,transparent_70%)]"
        />
        <div className="absolute inset-y-0 left-1/2 aspect-square h-full -translate-x-1/2">
          <Image
            src={STILL}
            alt="Sculpture bust of Maharishi Punarvasu Atreya"
            fill
            loading="eager"
            sizes="(min-width: 1200px) 540px, (min-width: 1024px) 470px, (min-width: 640px) 370px, 300px"
            className={`object-contain transition-opacity duration-300 ${
              rendered ? "lg:opacity-0 motion-reduce:!opacity-100" : "opacity-100"
            }`}
          />
          <div
            ref={mount}
            inert
            aria-hidden="true"
            className={`absolute inset-0 hidden transition-opacity duration-300 lg:block motion-reduce:!hidden ${
              rendered ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>

      {/* Orbiting Feature Cards */}
      <nav
        aria-label="Study features"
        className="pointer-events-none absolute inset-0"
      >
        {FEATURES.map(({ title, description, href, icon: Icon }, index) => (
          <Link
            key={href}
            href={href}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") hoveredRef.current = true;
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") hoveredRef.current = false;
            }}
            onFocus={() => {
              focusedRef.current = true;
            }}
            onBlur={() => {
              focusedRef.current = false;
            }}
            style={{
              transform: "translate3d(-50%, -50%, 0)",
              willChange: "transform, opacity",
            }}
            className="group pointer-events-auto absolute left-1/2 top-[60%] flex min-h-[3.5rem] w-[9.75rem] min-w-0 items-center gap-2 rounded-2xl border border-surfaceBorder bg-surface/95 px-2.5 py-2 text-foreground shadow-[0_12px_32px_-14px_rgba(20,43,30,0.55)] backdrop-blur-sm transition-colors hover:border-primaryText sm:min-h-[4.05rem] sm:w-[11.75rem] sm:gap-2.5 sm:px-3 sm:py-2.5 lg:w-[clamp(10.5rem,15.5vw,13rem)]"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#edf2ea] text-primaryText dark:bg-[#223027] sm:h-8 sm:w-8">
              <Icon size={16} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold leading-tight sm:text-sm">
                {title}
              </span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-foreground/75 sm:mt-1 sm:text-xs">
                {description}
              </span>
            </span>
            <ArrowUpRight
              size={14}
              className="shrink-0 text-primaryText"
              aria-hidden="true"
            />
          </Link>
        ))}
      </nav>

      {/* Bottom Caption + Accessible Orbit Pause/Resume Button */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2">
        <p className="text-center text-xs font-medium text-foreground/75">
          Maharishi Punarvasu Atreya
        </p>
        <button
          type="button"
          onClick={toggleManualPause}
          aria-pressed={isPaused}
          aria-label={isPaused ? "Resume card orbit" : "Pause card orbit"}
          className="pointer-events-auto inline-flex h-6 w-6 items-center justify-center rounded-full border border-surfaceBorder bg-surface/85 text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:border-primaryText hover:text-primaryText motion-reduce:hidden"
        >
          {isPaused ? (
            <Play size={11} aria-hidden="true" />
          ) : (
            <Pause size={11} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
