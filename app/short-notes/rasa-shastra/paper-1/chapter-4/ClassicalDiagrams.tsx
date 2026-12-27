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

/** Realistic multi-layered 3-tongue flame centered at (cx, baseY) rising upward */
function FlameCluster({
  cx,
  baseY,
  scale = 1,
}: {
  cx: number;
  baseY: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${baseY}) scale(${scale})`}>
      {/* Soft glowing ember bed */}
      <ellipse cx="0" cy="2.5" rx="23" ry="3.2" fill="#ea580c" fillOpacity="0.24" />
      <line
        x1="-17"
        y1="2.2"
        x2="17"
        y2="2.2"
        stroke="#c2410c"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Outer flame silhouette (vivid orange-red) */}
      <path
        d="M -22 0 C -28 -6, -27 -17, -20 -25 C -18 -18, -16 -14, -12 -14 C -12 -24, -6 -32, 1 -38 C 0 -29, 8 -25, 11 -14 C 15 -18, 18 -21, 21 -26 C 26 -18, 27 -6, 22 0 Q 0 5, -22 0 Z"
        fill="#ea580c"
        stroke="#c2410c"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Middle flame layer (amber-gold) */}
      <path
        d="M -15 0 C -19 -6, -18 -13, -14 -18 C -12 -13, -9 -11, -7 -10 C -7 -18, -3 -24, 1 -29 C 1 -22, 6 -19, 8 -11 C 11 -14, 13 -16, 15 -19 C 18 -13, 19 -6, 15 0 Q 0 3.5, -15 0 Z"
        fill="#f59e0b"
      />

      {/* Hot inner core (luminous pale yellow) */}
      <path
        d="M -7.5 -0.5 C -10 -5, -8 -12, 0 -19 C 2 -13, 8 -10, 7.5 -0.5 Q 0 2, -7.5 -0.5 Z"
        fill="#fef08a"
      />

      {/* Tiny rising sparks */}
      <circle cx="-9" cy="-31" r="1.3" fill="#f97316" opacity="0.85" />
      <circle cx="11" cy="-32" r="1.1" fill="#fbbf24" opacity="0.85" />
    </g>
  );
}

/** Single flickering flame tongue for fire-mound surfaces (e.g., Patala Yantra) */
function SmallFlame({
  cx,
  baseY,
  scale = 1,
  rotate = 0,
}: {
  cx: number;
  baseY: number;
  scale?: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${baseY}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M -6.5 0 C -9 -5, -5.5 -11.5, 1 -19 C 1 -13, 6.5 -10, 6.5 0 Q 0 2.2, -6.5 0 Z"
        fill="#ea580c"
        stroke="#c2410c"
        strokeWidth="0.7"
      />
      <path
        d="M -3.5 -0.2 C -4.8 -3.8, -2.5 -8, 0.5 -12.5 C 1 -8.5, 3.8 -6.2, 3.5 -0.2 Q 0 1.2, -3.5 -0.2 Z"
        fill="#fde047"
      />
    </g>
  );
}

function DolaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="दोल यन्त्र (Dola Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Vessel */}
      <path
        d="M82 68 L82 152 Q82 178 148 178 Q214 178 214 152 L214 68"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      <ellipse
        cx="148"
        cy="68"
        rx="66"
        ry="9"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Liquid inside */}
      <path
        d="M85 98 Q116 92 148 98 T211 98 L211 150 Q211 174 148 174 Q85 174 85 150 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.55"
      />

      {/* Horizontal rod (Danda) */}
      <rect
        x="58"
        y="56"
        width="180"
        height="7"
        rx="3"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />

      {/* Thread & Pottali */}
      <line
        x1="148"
        y1="63"
        x2="148"
        y2="106"
        stroke="var(--theme-text)"
        strokeWidth="1.8"
      />
      <circle
        cx="148"
        cy="128"
        r="21"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      <path
        d="M140 107 L148 102 L156 107"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />

      {/* Realistic Manda Agni flame */}
      <FlameCluster cx={148} baseY={223} scale={0.95} />

      {/* Pointer lines & Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="238" y1="60" x2="250" y2="60" />
        <line x1="204" y1="100" x2="250" y2="100" />
        <line x1="170" y1="128" x2="250" y2="128" />
        <line x1="214" y1="158" x2="250" y2="158" />
        <line x1="175" y1="208" x2="250" y2="208" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="254" y="64">दण्ड (Rod)</text>
        <text x="254" y="104">द्रव / क्वाथ</text>
        <text x="254" y="132" fill="var(--theme-accent)">पोटली (औषध)</text>
        <text x="254" y="162">पात्र (Vessel)</text>
        <text x="254" y="212" fill="var(--theme-accent)">मन्द अग्नि</text>
      </g>
    </svg>
  );
}

function ValukaYantraSvg() {
  const sandDots = [
    [94, 110], [104, 128], [92, 148], [108, 162], [190, 112],
    [182, 134], [196, 152], [176, 164], [116, 102], [174, 102],
  ] as const;

  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="वालुका यन्त्र (Valuka Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Outer Sand Vessel */}
      <path
        d="M74 74 L74 152 Q74 182 144 182 Q214 182 214 152 L214 74"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      {/* Sand fill */}
      <path
        d="M77 92 L211 92 L211 150 Q211 178 144 178 Q77 178 77 150 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
      />
      {sandDots.map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="1.8"
          fill="var(--theme-border)"
          opacity="0.7"
        />
      ))}

      {/* Inner Kupi (Glass Bottle) */}
      <path
        d="M135 44 L135 88 Q116 98 116 132 Q116 164 144 164 Q172 164 172 132 Q172 98 153 88 L153 44 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      {/* Kapadmitti outer jacket */}
      <path
        d="M131 86 Q111 97 111 132 Q111 169 144 169 Q177 169 177 132 Q177 97 157 86"
        fill="none"
        stroke="var(--theme-text)"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      {/* Kajjali at bottom */}
      <path
        d="M120 146 L168 146 Q165 162 144 162 Q123 162 120 146 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.65"
      />

      {/* Realistic Kramasha Agni flame */}
      <FlameCluster cx={144} baseY={226} scale={1.02} />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="155" y1="54" x2="236" y2="54" />
        <line x1="196" y1="98" x2="236" y2="98" />
        <line x1="178" y1="130" x2="236" y2="130" />
        <line x1="162" y1="154" x2="236" y2="154" />
        <line x1="173" y1="208" x2="236" y2="208" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="240" y="58" fill="var(--theme-accent)">काचकूपी मुख</text>
        <text x="240" y="102">वालुका (रेत)</text>
        <text x="240" y="134">कपड़मिट्टी लेप</text>
        <text x="240" y="158">औषध (कज्जली)</text>
        <text x="240" y="212" fill="var(--theme-accent)">क्रमशः अग्नि</text>
      </g>
    </svg>
  );
}

function PatalaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="पाताल यन्त्र (Patala Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Ground line */}
      <line
        x1="20"
        y1="126"
        x2="228"
        y2="126"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />

      {/* Cow-dung / Fire mound around upper pot */}
      <path
        d="M52 126 Q56 64 128 38 Q200 64 204 126"
        fill="#ea580c"
        fillOpacity="0.14"
        stroke="#ea580c"
        strokeWidth="1.6"
        strokeDasharray="5 3"
      />

      {/* Flickering flame tongues around cow-dung mound */}
      <SmallFlame cx={68} baseY={92} scale={0.85} rotate={-22} />
      <SmallFlame cx={96} baseY={58} scale={0.9} rotate={-10} />
      <SmallFlame cx={160} baseY={58} scale={0.9} rotate={12} />
      <SmallFlame cx={188} baseY={92} scale={0.85} rotate={24} />

      {/* Inverted Upper Pot */}
      <path
        d="M110 126 L110 112 Q84 106 84 82 Q84 52 128 52 Q172 52 172 82 Q172 106 146 112 L146 126 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />

      {/* Perforated mesh & Sandhi-bandhana */}
      <line
        x1="108"
        y1="126"
        x2="148"
        y2="126"
        stroke="var(--theme-accent)"
        strokeWidth="3.5"
        strokeDasharray="4 3"
      />

      {/* Buried Lower Pot */}
      <path
        d="M110 126 L110 140 Q86 146 86 176 Q86 212 128 212 Q170 212 170 176 Q170 146 146 140 L146 126"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />

      {/* Dripping oil & collected liquid */}
      <circle cx="128" cy="146" r="2.6" fill="var(--theme-accent)" />
      <circle cx="128" cy="162" r="2.6" fill="var(--theme-accent)" />
      <path
        d="M92 192 L164 192 Q158 210 128 210 Q98 210 92 192 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.5"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="172" y1="68" x2="234" y2="68" />
        <line x1="196" y1="98" x2="234" y2="98" />
        <line x1="152" y1="126" x2="234" y2="126" />
        <line x1="170" y1="168" x2="234" y2="168" />
        <line x1="154" y1="202" x2="234" y2="202" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="238" y="72">ऊर्ध्व पात्र (औषध)</text>
        <text x="238" y="102" fill="var(--theme-accent)">उपले व अग्नि</text>
        <text x="238" y="130">भूमि स्तर व जाली</text>
        <text x="238" y="172">अधः पात्र (गड्ढा)</text>
        <text x="238" y="206" fill="var(--theme-accent)">संकलित तैल/द्रव</text>
      </g>
    </svg>
  );
}

function VidyadharaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="विद्याधर यन्त्र (Vidyadhara Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Upper Pot (Cold Water) */}
      <path
        d="M84 42 L84 96 Q84 118 138 118 Q192 118 192 96 L192 42 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.55"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      <path
        d="M87 64 Q112 59 138 64 T189 64"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="1.8"
      />

      {/* Lower Pot */}
      <path
        d="M80 112 L80 164 Q80 186 138 186 Q196 186 196 164 L196 112"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />

      {/* Sandhi-bandhana joint */}
      <rect
        x="75"
        y="108"
        width="126"
        height="8"
        rx="4"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="1.8"
      />

      {/* Sublimed deposit on upper pot bottom */}
      <path
        d="M110 120 Q138 128 166 120"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Rising vapor arrows */}
      <g stroke="var(--theme-accent)" strokeWidth="1.6">
        <line x1="120" y1="160" x2="120" y2="132" />
        <line x1="138" y1="160" x2="138" y2="132" />
        <line x1="156" y1="160" x2="156" y2="132" />
      </g>

      {/* Drug layer */}
      <path
        d="M88 166 L188 166 Q182 182 138 182 Q94 182 88 166 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.45"
      />

      {/* Realistic Agni / Chulha flame */}
      <FlameCluster cx={138} baseY={227} scale={0.96} />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="192" y1="68" x2="222" y2="68" />
        <line x1="201" y1="112" x2="222" y2="112" />
        <line x1="166" y1="124" x2="222" y2="140" />
        <line x1="192" y1="172" x2="222" y2="172" />
        <line x1="165" y1="210" x2="222" y2="210" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="226" y="72">शीतल जल पात्र</text>
        <text x="226" y="116">संधि-बंधन</text>
        <text x="226" y="144" fill="var(--theme-accent)">ऊर्ध्व पातित द्रव्य</text>
        <text x="226" y="176">रसद्रव्य (अधः)</text>
        <text x="226" y="214" fill="var(--theme-accent)">अग्नि / चूल्हा</text>
      </g>
    </svg>
  );
}

function KhalvaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="खल्व यन्त्र (Khalva Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Stone Mortar outer */}
      <path
        d="M36 108 Q38 190 92 194 L168 194 Q222 190 224 108 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      {/* Mortar inner cavity */}
      <path
        d="M54 114 Q58 172 98 175 L162 175 Q202 172 206 114 Z"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="1.8"
      />
      {/* Powder / Kajjali */}
      <path
        d="M84 156 Q130 148 176 156 Q168 173 130 173 Q92 173 84 156 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.5"
      />

      {/* Pestle (Musala) */}
      <path
        d="M174 42 Q186 38 192 48 L152 154 Q142 164 128 158 Q118 152 124 140 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />

      {/* Grinding motion cue */}
      <path
        d="M78 134 Q102 124 114 138"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="1.6"
        strokeDasharray="3 2"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="184" y1="62" x2="238" y2="62" />
        <line x1="224" y1="118" x2="238" y2="118" />
        <line x1="170" y1="162" x2="238" y2="162" />
        <line x1="184" y1="194" x2="238" y2="198" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="242" y="66" fill="var(--theme-accent)">मूसल (Pestle)</text>
        <text x="242" y="122">पत्थर/लौह खल्व</text>
        <text x="242" y="166" fill="var(--theme-accent)">मर्दन (कज्जली)</text>
        <text x="242" y="202">स्थिर आधार</text>
      </g>
    </svg>
  );
}

function ArkapatanaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="अर्कपातन यन्त्र (Arkapatana Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Distillation pot */}
      <path
        d="M28 106 Q28 172 68 172 Q108 172 108 106 Q108 86 84 82 L84 68 L52 68 L52 82 Q28 86 28 106 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      {/* Liquid in pot */}
      <path
        d="M32 132 L104 132 Q100 168 68 168 Q36 168 32 132 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.3"
      />

      {/* Realistic flame below distillation pot */}
      <FlameCluster cx={68} baseY={210} scale={0.86} />

      {/* Condenser water tank */}
      <rect
        x="140"
        y="72"
        width="102"
        height="70"
        rx="8"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.5"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Vapor tube passing cleanly through condenser into receiver neck */}
      <path
        d="M68 68 L68 50 L118 50 L140 86 L242 126 L287 126 L287 154"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Receiver flask */}
      <path
        d="M276 142 L276 160 L256 206 L318 206 L298 160 L298 142 Z"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      <path
        d="M264 188 L310 188 L316 204 L258 204 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.45"
      />
      <circle cx="287" cy="170" r="2.5" fill="var(--theme-accent)" />

      {/* Labels */}
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700" textAnchor="middle">
        <text x="68" y="34">आसवन पात्र</text>
        <text x="191" y="58" fill="var(--theme-accent)">वाष्प नली (Condenser)</text>
        <text x="191" y="162">शीतल जल पात्र</text>
        <text x="68" y="226" fill="var(--theme-accent)">अग्नि (ऊष्मा)</text>
        <text x="287" y="226" fill="var(--theme-accent)">ग्राहक पात्र (अर्क)</text>
      </g>
    </svg>
  );
}

function KupiYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="कूपी यन्त्र (Kupi Yantra) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Cork stopper */}
      <rect
        x="114"
        y="34"
        width="26"
        height="16"
        rx="3"
        fill="var(--theme-accent)"
        fillOpacity="0.7"
      />

      {/* Glass Kupi */}
      <path
        d="M114 50 L114 106 Q76 118 76 164 Q76 208 127 208 Q178 208 178 164 Q178 118 140 106 L140 50 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.35"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* 7-layer Kapadmitti wrap */}
      <path
        d="M108 102 Q70 116 70 164 Q70 214 127 214 Q184 214 184 164 Q184 116 146 102"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
        strokeDasharray="5 3"
      />

      {/* Sublimed Rasasindura at neck */}
      <rect
        x="115"
        y="84"
        width="24"
        height="22"
        rx="4"
        fill="var(--theme-accent)"
        fillOpacity="0.55"
      />

      {/* Kajjali at base */}
      <path
        d="M84 178 L170 178 Q166 205 127 205 Q88 205 84 178 Z"
        fill="var(--theme-text)"
        fillOpacity="0.28"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="142" y1="44" x2="212" y2="44" />
        <line x1="142" y1="95" x2="212" y2="95" />
        <line x1="184" y1="148" x2="212" y2="148" />
        <line x1="168" y1="192" x2="212" y2="192" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="216" y="48">डाट / मुख (Cork)</text>
        <text x="216" y="99" fill="var(--theme-accent)">कण्ठस्थ रससिन्दूर</text>
        <text x="216" y="152">कपड़मिट्टी (7 स्तर)</text>
        <text x="216" y="196">औषध / कज्जली</text>
      </g>
    </svg>
  );
}

function SharavaSamputaSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="शराव सम्पुट यन्त्र (Sharava Samputa) नामांकित चित्र"
      className="block h-auto w-full"
    >
      {/* Upper inverted saucer */}
      <path
        d="M48 118 Q62 66 128 66 Q194 66 208 118 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.4"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* Lower saucer */}
      <path
        d="M48 124 Q62 176 128 176 Q194 176 208 124 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.4"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* Chakrika (drug pellet inside) */}
      <ellipse
        cx="128"
        cy="144"
        rx="40"
        ry="10"
        fill="var(--theme-accent)"
        fillOpacity="0.65"
      />

      {/* Sandhi-bandhana rim seal */}
      <rect
        x="42"
        y="115"
        width="172"
        height="12"
        rx="6"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="184" y1="84" x2="226" y2="84" />
        <line x1="214" y1="121" x2="226" y2="121" />
        <line x1="168" y1="146" x2="226" y2="152" />
        <line x1="184" y1="168" x2="226" y2="182" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="230" y="88">ऊर्ध्व शराव</text>
        <text x="230" y="125" fill="var(--theme-accent)">संधि-बंधन (मुद्रा)</text>
        <text x="230" y="156" fill="var(--theme-accent)">औषध चक्रिका</text>
        <text x="230" y="186">अधः शराव</text>
      </g>
    </svg>
  );
}

const CLASSICAL_DIAGRAMS = [
  {
    id: "dola-yantra",
    title: "1. दोल यन्त्र (Dola Yantra)",
    caption: "उपयोग: स्वेदन — पारद, विष व खनिज शोधन",
    render: () => <DolaYantraSvg />,
  },
  {
    id: "valuka-yantra",
    title: "2. वालुका यन्त्र (Valuka Yantra)",
    caption: "उपयोग: समान ऊष्मा द्वारा कूपीपक्व रसायन निर्माण",
    render: () => <ValukaYantraSvg />,
  },
  {
    id: "patala-yantra",
    title: "3. पाताल यन्त्र (Patala Yantra)",
    caption: "उपयोग: अधः पातन — तैल व द्रव संग्रहण",
    render: () => <PatalaYantraSvg />,
  },
  {
    id: "vidyadhara-yantra",
    title: "4. विद्याधर यन्त्र (Vidyadhara Yantra)",
    caption: "उपयोग: ऊर्ध्व पातन व पारद संस्कार",
    render: () => <VidyadharaYantraSvg />,
  },
  {
    id: "khalva-yantra",
    title: "5. खल्व यन्त्र (Khalva Yantra)",
    caption: "उपयोग: मर्दन, कज्जली व सूक्ष्म चूर्ण निर्माण",
    render: () => <KhalvaYantraSvg />,
  },
  {
    id: "arkapatana-yantra",
    title: "6. अर्कपातन यन्त्र (Arkapatana Yantra)",
    caption: "उपयोग: वाष्पीकरण व संघनन द्वारा अर्क कल्पना",
    render: () => <ArkapatanaYantraSvg />,
  },
  {
    id: "kupi-yantra",
    title: "7. कूपी यन्त्र (Kupi Yantra)",
    caption: "उपयोग: रससिन्दूर / मल्लसिन्दूर (कूपीपक्व)",
    render: () => <KupiYantraSvg />,
  },
  {
    id: "sharava-samputa",
    title: "8. शराव सम्पुट (Sharava Yantra)",
    caption: "उपयोग: पुटपाक व भस्म मारण (बंद व्यवस्था)",
    render: () => <SharavaSamputaSvg />,
  },
] as const;

export function ClassicalYantraGallery() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(MIN_ZOOM);
  const [modalSurfaceStyle, setModalSurfaceStyle] =
    useState<React.CSSProperties>({});

  const activeDiagram =
    activeIndex !== null ? CLASSICAL_DIAGRAMS[activeIndex] : null;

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
        : (prev - 1 + CLASSICAL_DIAGRAMS.length) % CLASSICAL_DIAGRAMS.length
    );
  };

  const showNext = () => {
    setZoom(MIN_ZOOM);
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % CLASSICAL_DIAGRAMS.length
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
            : (prev - 1 + CLASSICAL_DIAGRAMS.length) % CLASSICAL_DIAGRAMS.length
        );
      } else if (event.key === "ArrowRight") {
        setZoom(MIN_ZOOM);
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % CLASSICAL_DIAGRAMS.length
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
      <p className="mt-4 font-sans text-xs font-semibold text-[var(--theme-text)] opacity-70">
        किसी भी चित्र पर टैप/क्लिक करके बड़े आकार (Zoom) में नामांकन देखें।
      </p>

      <div className="my-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {CLASSICAL_DIAGRAMS.map((diagram, index) => (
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
          aria-labelledby="yantra-modal-title"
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
                  Diagram {activeIndex + 1} of {CLASSICAL_DIAGRAMS.length}
                </span>
                <h3
                  id="yantra-modal-title"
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
