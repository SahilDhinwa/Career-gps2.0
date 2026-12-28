"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

function BallMillSvg() {
  const balls = [
    [90, 92],
    [82, 108],
    [84, 126],
    [92, 144],
    [106, 156],
    [124, 162],
    [142, 158],
    [156, 148],
    [108, 138],
    [124, 144],
    [106, 114],
    [126, 98],
    [146, 118],
    [164, 134],
  ] as const;

  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="बॉल मिल (Ball Mill) कार्य सिद्धांत नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Outer Cylinder Shell */}
      <circle
        cx="132"
        cy="122"
        r="68"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.28"
        stroke="var(--theme-border)"
        strokeWidth="3"
      />
      <circle
        cx="132"
        cy="122"
        r="60"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Powder bed at lower right */}
      <path
        d="M84 152 Q128 176 178 148 Q168 178 132 182 Q98 182 84 152 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.28"
      />

      {/* Cascading trajectory arrows */}
      <path
        d="M92 84 Q126 68 158 108"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <polygon points="161,112 153,109 159,103" fill="var(--theme-accent)" />

      {/* Drum Rotation Direction Arrow (Clockwise outside top-left) */}
      <path
        d="M66 76 Q82 50 116 44"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      <polygon points="122,43 113,40 115,48" fill="var(--theme-accent)" />

      {/* Grinding Balls */}
      {balls.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="6.5"
          fill="var(--theme-accent-bg)"
          stroke="var(--theme-accent)"
          strokeWidth="1.8"
        />
      ))}

      {/* Pointer lines & Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="122" y1="43" x2="222" y2="43" />
        <line x1="186" y1="84" x2="222" y2="84" />
        <line x1="154" y1="118" x2="222" y2="122" />
        <line x1="168" y1="154" x2="222" y2="162" />
        <line x1="132" y1="182" x2="222" y2="202" />
      </g>
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700">
        <text x="226" y="47" fill="var(--theme-accent)">घूर्णन दिशा (Optimum)</text>
        <text x="226" y="88">घूमता सिलेंडर (Drum)</text>
        <text x="226" y="126" fill="var(--theme-accent)">आघात (Impact)</text>
        <text x="226" y="166">स्टील / पोर्सिलेन बॉल्स</text>
        <text x="226" y="206">घर्षण (Attrition) व चूर्ण</text>
      </g>
    </svg>
  );
}

function EndRunnerSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="एंड रनर मशीन (End Runner Machine) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Top support arm */}
      <rect
        x="42"
        y="34"
        width="156"
        height="10"
        rx="4"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />
      <rect
        x="44"
        y="44"
        width="10"
        height="156"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Eccentric Vertical Pestle Shaft */}
      <rect
        x="140"
        y="44"
        width="10"
        height="72"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />
      {/* Heavy Pestle Head (Eccentrically placed) */}
      <rect
        x="126"
        y="112"
        width="38"
        height="48"
        rx="12"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.4"
      />

      {/* Scraper Blade on left side */}
      <path
        d="M96 44 L96 144 L106 154"
        fill="none"
        stroke="var(--theme-text)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Rotating Steel/Stone Mortar */}
      <path
        d="M72 106 L78 164 Q78 176 132 176 Q186 176 186 164 L192 106 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.35"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      {/* Drug layer at mortar floor */}
      <path
        d="M84 156 L180 156 Q178 172 132 172 Q86 172 84 156 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.4"
      />

      {/* Rotating Drive Pedestal below Mortar */}
      <rect
        x="122"
        y="176"
        width="20"
        height="24"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />
      <rect
        x="38"
        y="200"
        width="166"
        height="12"
        rx="4"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Rotation arrow around lower drive shaft */}
      <path
        d="M98 188 Q132 198 166 188"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />
      <polygon points="170,186 161,184 164,192" fill="var(--theme-accent)" />

      {/* Pointer lines & Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="150" y1="68" x2="216" y2="68" />
        <line x1="166" y1="130" x2="216" y2="112" />
        <line x1="190" y1="146" x2="216" y2="152" />
        <line x1="170" y1="188" x2="216" y2="192" />
      </g>
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700">
        <text x="220" y="72">मूसल दण्ड (Eccentric)</text>
        <text x="220" y="116" fill="var(--theme-accent)">भारी मूसल (Pestle)</text>
        <text x="220" y="156">घूमता खल्व पात्र</text>
        <text x="220" y="196" fill="var(--theme-accent)">मोटर घूर्णन (Motor)</text>
      </g>
    </svg>
  );
}

function EdgeRunnerSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="एज रनर मशीन (Edge Runner Machine) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Central Vertical Drive Shaft */}
      <rect
        x="126"
        y="34"
        width="12"
        height="136"
        rx="3"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />

      {/* Rotation arrow on top of shaft */}
      <path
        d="M110 46 Q132 34 154 46"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />
      <polygon points="158,48 150,41 150,50" fill="var(--theme-accent)" />

      {/* Horizontal Axle connecting the two rollers */}
      <rect
        x="68"
        y="108"
        width="128"
        height="10"
        rx="3"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Left Heavy Vertical Roller */}
      <rect
        x="76"
        y="76"
        width="28"
        height="78"
        rx="7"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.4"
      />
      <line
        x1="90"
        y1="82"
        x2="90"
        y2="148"
        stroke="var(--theme-accent)"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />

      {/* Right Heavy Vertical Roller */}
      <rect
        x="160"
        y="76"
        width="28"
        height="78"
        rx="7"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.4"
      />
      <line
        x1="174"
        y1="82"
        x2="174"
        y2="148"
        stroke="var(--theme-accent)"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />

      {/* Stationary Circular Pan / Bed */}
      <path
        d="M44 134 L44 170 Q44 182 132 182 Q220 182 220 170 L220 134"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.6"
      />
      {/* Material being crushed under rollers */}
      <path
        d="M52 156 L212 156 L212 170 Q212 178 132 178 Q52 178 52 170 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.35"
      />

      {/* Heavy Base Stand */}
      <rect
        x="60"
        y="182"
        width="144"
        height="16"
        rx="4"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Pointer lines & Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="140" y1="54" x2="226" y2="54" />
        <line x1="188" y1="96" x2="226" y2="96" />
        <line x1="196" y1="113" x2="226" y2="132" />
        <line x1="212" y1="166" x2="226" y2="168" />
        <line x1="204" y1="192" x2="226" y2="202" />
      </g>
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700">
        <text x="230" y="58" fill="var(--theme-accent)">केंद्रीय धुरी (Shaft)</text>
        <text x="230" y="100" fill="var(--theme-accent)">भारी पहिए (Rollers)</text>
        <text x="230" y="136">क्षैतिज अक्ष (Axle)</text>
        <text x="230" y="172">संपीडन व कतरन</text>
        <text x="230" y="206">स्थिर आधार (Bed)</text>
      </g>
    </svg>
  );
}

function TabletCompressionSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="टैबलेट कम्प्रेशन मशीन (Punch & Die) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Upper Punch */}
      <path
        d="M104 28 L148 28 L148 48 L138 56 L138 102 L114 102 L114 56 L104 48 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      {/* Downward compression arrow */}
      <line
        x1="126"
        y1="40"
        x2="126"
        y2="88"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      <polygon points="126,94 121,84 131,84" fill="var(--theme-accent)" />

      {/* Die Table / Die Wall (Left & Right blocks) */}
      <rect
        x="48"
        y="96"
        width="64"
        height="52"
        rx="4"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.55"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />
      <rect
        x="140"
        y="96"
        width="64"
        height="52"
        rx="4"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.55"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* Compressed Tablet inside Die Cavity */}
      <rect
        x="114"
        y="108"
        width="24"
        height="24"
        rx="5"
        fill="var(--theme-accent)"
        fillOpacity="0.72"
      />

      {/* Lower Punch */}
      <path
        d="M114 136 L138 136 L138 184 L148 192 L148 212 L104 212 L104 192 L114 184 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      {/* Upward counter-pressure / ejection arrow */}
      <line
        x1="126"
        y1="196"
        x2="126"
        y2="148"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      <polygon points="126,142 121,152 131,152" fill="var(--theme-accent)" />

      {/* Pointer lines & Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="148" y1="44" x2="218" y2="44" />
        <line x1="204" y1="106" x2="218" y2="96" />
        <line x1="138" y1="120" x2="218" y2="132" />
        <line x1="148" y1="198" x2="218" y2="196" />
      </g>
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700">
        <text x="222" y="48" fill="var(--theme-accent)">अपर पंच (Upper Punch)</text>
        <text x="222" y="100">डाई टेबल (Die Block)</text>
        <text x="222" y="136" fill="var(--theme-accent)">वटी / टैबलेट (Die Cavity)</text>
        <text x="222" y="200">लोअर पंच (Ejection)</text>
      </g>
    </svg>
  );
}

function DistillationPlantSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="आसवन संयंत्र (Distillation Plant) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Boiling Still Vessel */}
      <path
        d="M28 96 L28 168 Q28 184 68 184 Q108 184 108 168 L108 96 Q108 78 68 78 Q28 78 28 96 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.4"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />
      {/* Steam Jacket around lower half */}
      <path
        d="M22 132 L22 170 Q22 192 68 192 Q114 192 114 170 L114 132"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      {/* Boiling liquid inside */}
      <path
        d="M32 132 Q50 127 68 132 T104 132 L104 166 Q104 180 68 180 Q32 180 32 166 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.32"
      />

      {/* Overhead Vapor Pipe */}
      <path
        d="M68 78 L68 46 L142 46 L254 128 L296 128 L296 148"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Liebig / Shell-and-Tube Condenser Jacket */}
      <polygon
        points="158,48 248,114 236,130 146,64"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.6"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Counter-current Cooling Water ports: Cold In (bottom) -> Hot Out (top) */}
      <line x1="230" y1="126" x2="218" y2="148" stroke="var(--theme-accent)" strokeWidth="2" />
      <line x1="164" y1="52" x2="176" y2="32" stroke="var(--theme-border)" strokeWidth="2" />

      {/* Receiver Tank */}
      <rect
        x="268"
        y="144"
        width="56"
        height="62"
        rx="8"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      <rect
        x="271"
        y="176"
        width="50"
        height="27"
        rx="4"
        fill="var(--theme-accent)"
        fillOpacity="0.45"
      />
      <circle cx="296" cy="162" r="2.5" fill="var(--theme-accent)" />

      {/* Labels */}
      <g fill="var(--theme-text)" fontSize="10.5" fontWeight="700" textAnchor="middle">
        <text x="68" y="34">वाष्पीकरण पात्र</text>
        <text x="192" y="24">गर्म जल निकास (Out)</text>
        <text x="206" y="164" fill="var(--theme-accent)">शीतल जल प्रवेश (In)</text>
        <text x="68" y="214" fill="var(--theme-accent)">स्टीम जैकेट (ऊष्मा)</text>
        <text x="296" y="224" fill="var(--theme-accent)">अर्क संग्रह पात्र</text>
      </g>
    </svg>
  );
}

function PyrometerSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="पायरोमीटर (Pyrometer) कार्य सिद्धांत नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* High-Temp Furnace / Puta Source on Left */}
      <rect
        x="22"
        y="74"
        width="68"
        height="92"
        rx="10"
        fill="#ea580c"
        fillOpacity="0.18"
        stroke="#ea580c"
        strokeWidth="2.4"
      />
      <circle cx="56" cy="120" r="20" fill="#f59e0b" fillOpacity="0.65" />
      <circle cx="56" cy="120" r="10" fill="#fef08a" />

      {/* Thermal Radiation Waves */}
      <g stroke="#ea580c" strokeWidth="1.8" fill="none">
        <path d="M96 104 Q108 98 120 104 T144 104" />
        <path d="M96 120 Q108 114 120 120 T144 120" />
        <path d="M96 136 Q108 130 120 136 T144 136" />
      </g>

      {/* Optical Focusing Lens */}
      <ellipse
        cx="164"
        cy="120"
        rx="9"
        ry="34"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />

      {/* Converging Rays to Sensor */}
      <line x1="173" y1="98" x2="218" y2="120" stroke="#f59e0b" strokeWidth="1.6" />
      <line x1="173" y1="142" x2="218" y2="120" stroke="#f59e0b" strokeWidth="1.6" />

      {/* Pyrometer Housing & Detector */}
      <rect
        x="218"
        y="80"
        width="118"
        height="80"
        rx="12"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />
      {/* Thermal Sensor / Detector */}
      <rect
        x="220"
        y="108"
        width="14"
        height="24"
        rx="3"
        fill="var(--theme-accent)"
      />
      {/* Digital Display Screen */}
      <rect
        x="246"
        y="96"
        width="78"
        height="48"
        rx="6"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />
      <text
        x="285"
        y="126"
        textAnchor="middle"
        fill="var(--theme-accent)"
        fontSize="16"
        fontWeight="700"
      >
        850°C
      </text>

      {/* Labels */}
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700" textAnchor="middle">
        <text x="56" y="56" fill="#ea580c">भट्टी / पुट</text>
        <text x="56" y="186">(उच्च ताप स्रोत)</text>
        <text x="122" y="76" fill="#ea580c">तापीय विकिरण</text>
        <text x="164" y="176">फोकस लेंस</text>
        <text x="278" y="64" fill="var(--theme-accent)">पायरोमीटर (Detector)</text>
        <text x="285" y="184">डिजिटल तापमापन</text>
      </g>
    </svg>
  );
}

const MODERN_DIAGRAMS = [
  {
    id: "ball-mill",
    title: "1. Ball Mill (बॉल मिल)",
    caption: "सिद्धांत: Impact व Attrition — भस्म व खनिजों का अतिसूक्ष्म चूर्णीकरण",
    render: () => <BallMillSvg />,
  },
  {
    id: "end-runner",
    title: "2. End Runner Machine (एंड रनर मिल)",
    caption: "सिद्धांत: घूमता खल्व पात्र व भारी मूसल — खल्व यन्त्र का यांत्रिक रूप",
    render: () => <EndRunnerSvg />,
  },
  {
    id: "edge-runner",
    title: "3. Edge Runner Machine (एज रनर मिल)",
    caption: "सिद्धांत: भारी पहियों द्वारा संपीडन व कतरन (Crushing & Shear)",
    render: () => <EdgeRunnerSvg />,
  },
  {
    id: "tablet-compression",
    title: "4. Tablet Compressing Machine (Punch & Die)",
    caption: "सिद्धांत: Upper व Lower Punch के बीच उच्च संपीडन दाब द्वारा वटी निर्माण",
    render: () => <TabletCompressionSvg />,
  },
  {
    id: "distillation-plant",
    title: "5. Distillation Plant (आसवन संयंत्र)",
    caption: "सिद्धांत: वाष्पीकरण व विपरीत-प्रवाह शीतलन द्वारा बड़े स्तर पर अर्क निर्माण",
    render: () => <DistillationPlantSvg />,
  },
  {
    id: "pyrometer",
    title: "6. Pyrometer (पायरोमीटर)",
    caption: "सिद्धांत: तापीय विकिरण / थर्मोकपल द्वारा मफल फर्नेस व पुट का उच्च ताप मापन",
    render: () => <PyrometerSvg />,
  },
] as const;

export function ModernMachineryGallery() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(MIN_ZOOM);
  const [modalSurfaceStyle, setModalSurfaceStyle] =
    useState<React.CSSProperties>({});

  const activeDiagram =
    activeIndex !== null ? MODERN_DIAGRAMS[activeIndex] : null;

  const openModal = (index: number) => {
    const canvas = galleryRef.current?.closest("[data-handwritten-canvas]");
    if (canvas) {
      const styles = window.getComputedStyle(canvas);
      setModalSurfaceStyle({
        backgroundColor: styles.backgroundColor,
        backgroundImage:
          styles.backgroundImage !== "none" ? styles.backgroundImage : undefined,
      });
    }
    setZoom(MIN_ZOOM);
    setActiveIndex(index);
  };

  const closeModal = () => {
    setActiveIndex(null);
    setZoom(MIN_ZOOM);
  };

  const showPrev = () => {
    setZoom(MIN_ZOOM);
    setActiveIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + MODERN_DIAGRAMS.length) % MODERN_DIAGRAMS.length
    );
  };

  const showNext = () => {
    setZoom(MIN_ZOOM);
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % MODERN_DIAGRAMS.length
    );
  };

  const zoomIn = () =>
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));

  const zoomOut = () =>
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));

  const resetZoom = () => setZoom(MIN_ZOOM);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
        setZoom(MIN_ZOOM);
      } else if (event.key === "ArrowLeft") {
        setZoom(MIN_ZOOM);
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + MODERN_DIAGRAMS.length) % MODERN_DIAGRAMS.length
        );
      } else if (event.key === "ArrowRight") {
        setZoom(MIN_ZOOM);
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % MODERN_DIAGRAMS.length
        );
      } else if (event.key === "+" || event.key === "=") {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
      } else if (event.key === "-") {
        setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
      } else if (event.key === "0") {
        setZoom(MIN_ZOOM);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex]);

  return (
    <div ref={galleryRef}>
      <p className="mt-2 font-sans text-xs font-semibold text-[var(--theme-text)] opacity-70">
        आधुनिक मशीनों के कार्य सिद्धांत (Cross-Sections) — किसी भी चित्र पर टैप करके Zoom करें।
      </p>

      <div className="my-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {MODERN_DIAGRAMS.map((diagram, index) => (
          <figure
            key={diagram.id}
            className="flex flex-col justify-between rounded-xl border-2 border-dashed border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/30 p-3 transition-colors hover:border-[var(--theme-accent)] sm:p-4"
          >
            <button
              type="button"
              onClick={() => openModal(index)}
              aria-label={`ज़ूम करके देखें: ${diagram.title}`}
              className="group flex w-full cursor-zoom-in flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--theme-accent)]">
                  {diagram.title}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--theme-border)]/70 bg-[var(--theme-accent-bg)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--theme-text)] opacity-80 transition-opacity group-hover:border-[var(--theme-accent)] group-hover:text-[var(--theme-accent)] group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Zoom
                </span>
              </div>

              <div className="mx-auto w-full max-w-[360px]">
                {diagram.render()}
              </div>
            </button>

            <figcaption className="mt-2 border-t border-dashed border-[var(--theme-border)]/45 pt-2 text-center text-xs font-semibold text-[var(--theme-text)] opacity-80">
              {diagram.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      {/* TAP-TO-ZOOM MODAL VIEWER */}
      {activeDiagram && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modern-modal-title"
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={modalSurfaceStyle}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[var(--theme-accent)] bg-surface text-[var(--theme-text)] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[var(--theme-border)]/60 bg-[var(--theme-accent-bg)]/45 px-4 py-3">
              <div className="min-w-0">
                <span className="block font-sans text-[11px] font-bold uppercase tracking-wider text-[var(--theme-text)] opacity-70">
                  Machine Diagram {activeIndex + 1} of {MODERN_DIAGRAMS.length}
                </span>
                <h3
                  id="modern-modal-title"
                  className="truncate text-base font-bold text-[var(--theme-accent)] sm:text-lg"
                >
                  {activeDiagram.title}
                </h3>
              </div>

              {/* Zoom & Close Controls */}
              <div className="flex items-center gap-1.5 font-sans">
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Zoom out"
                  title="Zoom out (-)"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/60 text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Reset zoom"
                  title="Reset zoom (0)"
                  className="inline-flex h-9 min-w-[64px] items-center justify-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/60 px-2 text-xs font-bold text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
                >
                  {Math.round(zoom * 100)}%
                  {zoom > MIN_ZOOM && (
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/60 text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close diagram viewer"
                  title="Close (Esc)"
                  className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--theme-accent)] bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] transition-colors hover:bg-[var(--theme-accent)] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable / Zoomable SVG Stage */}
            <div className="flex-1 overflow-auto p-3 sm:p-6">
              <div
                className="mx-auto transition-[width] duration-200"
                style={{ width: `${Math.round(zoom * 100)}%`, minWidth: "100%" }}
              >
                {activeDiagram.render()}
              </div>
            </div>

            {/* Modal Footer with Prev / Next */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[var(--theme-border)]/60 bg-[var(--theme-accent-bg)]/35 px-4 py-3">
              <p className="text-xs font-bold text-[var(--theme-text)] opacity-85 sm:text-sm">
                {activeDiagram.caption}
              </p>

              <div className="flex items-center gap-2 font-sans">
                <button
                  type="button"
                  onClick={showPrev}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/60 px-3 py-1.5 text-xs font-bold text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/60 px-3 py-1.5 text-xs font-bold text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
