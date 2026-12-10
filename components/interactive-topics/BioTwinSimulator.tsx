"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowRight, Brain, CheckCircle2, Sparkles } from "lucide-react";
import { BIO_SIMULATOR_TITLE } from "@/lib/content/bio-simulator";
import { BIO_SYSTEMS, BIO_TOPICS, DEMO_METER_LABELS, type BioSimulatorMode } from "./bio-simulator-data";

export function BioTwinSimulator({ experimental = false }: { experimental?: boolean }) {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [mode, setMode] = useState<BioSimulatorMode>("ayurvedic");
  const glowId = useId();
  const demoHeadingId = useId();
  const mapLegendId = useId();

  const activeOrgan = BIO_SYSTEMS[selectedIndex];
  const activeData = activeOrgan[mode];
  const isAyurvedic = mode === "ayurvedic";
  const highlightsFootLink = activeOrgan.id === "ocular" || activeOrgan.id === "plantar";
  const meterColor = isAyurvedic ? "bg-gradient-to-r from-[#e5c17b] to-emerald-400" : "bg-gradient-to-r from-rose-500 to-orange-500";

  const handleSelectOrgan = (index: number) => {
    setSelectedIndex(index);
  };

  return (
    <div data-page-main="" className="min-h-screen bg-[#070d0a] text-[#f4f1ea] selection:bg-[#d4af37] selection:text-black pb-16">
      <header className="border-b border-white/10 bg-[#070d0a]/90 backdrop-blur-md lg:sticky lg:top-[4.3125rem] lg:z-40">
        <div className="site-container-wide flex flex-wrap items-center justify-between gap-3 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-white/75 hover:text-[#e5c17b] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <span className="text-white/20">•</span>
            <Link
              href={experimental ? "/experimental" : "/interactive-topics"}
              className="text-xs sm:text-sm font-semibold text-white/60 hover:text-white transition-colors"
            >
              {experimental ? "Experimental Lab" : "Interactive Topics"}
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e5c17b]/15 border border-[#e5c17b]/40 text-[#e5c17b] text-[11px] font-extrabold uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {experimental && "Experiment 020 • "}{BIO_SIMULATOR_TITLE}
          </div>
        </div>
      </header>

      <div className="site-container-wide pt-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Interactive <span className="text-[#e5c17b]">Bio-Twin Simulator</span>
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-white/65 max-w-md">
            Select a body region and switch between modern physiology and classical Ayurveda. The map is a study illustration. It uses no personal health data.
          </p>
        </div>

        <div role="group" aria-label="Choose a body region" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {BIO_SYSTEMS.map((sys, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={sys.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectOrgan(idx)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[#e5c17b] text-[#0b130e] border-[#e5c17b] shadow-lg scale-[1.02] font-black"
                    : "bg-white/5 text-white/80 border-white/10 hover:border-white/30 hover:bg-white/10 font-bold"
                }`}
              >
                <span
                  className={`block text-[10px] uppercase tracking-wider mb-0.5 ${
                    active ? "text-[#0b130e]/75" : "text-[#e5c17b]"
                  }`}
                >
                  {sys.timeWindow}
                </span>
                <span className="text-xs sm:text-sm leading-tight block">
                  {sys.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">

          {/* -------------------------------------------------------
              LEFT COLUMN (5 COLS): INTERACTIVE SVG ANATOMICAL TWIN
              ------------------------------------------------------- */}
          <div
            className={`lg:col-span-5 rounded-3xl border p-6 flex flex-col justify-between relative overflow-hidden transition-colors duration-500 ${
              isAyurvedic
                ? "bg-gradient-to-b from-[#0e2218] to-[#08120d] border-emerald-500/40"
                : "bg-gradient-to-b from-[#281115] to-[#12080a] border-rose-500/40"
            }`}
          >
            {/* Top Status Readout */}
            <div className="z-10 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border ${
                  isAyurvedic
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-rose-500/20 text-rose-300 border-rose-500/40"
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full motion-safe:animate-ping ${
                    isAyurvedic ? "bg-emerald-400" : "bg-rose-400"
                  }`}
                />
                {isAyurvedic ? "Classical Ayurveda" : "Modern Physiology"}
              </span>

              <span className="text-xs font-mono text-white/60">
                {selectedIndex + 1} of {BIO_SYSTEMS.length}
              </span>
            </div>

            {/* Interactive SVG Human Silhouette + Nadi Pathways */}
            <div className="relative my-2 flex flex-col items-center justify-center">
              <svg
                viewBox="0 0 300 370"
                className="w-full max-w-[270px] h-[310px] sm:h-[340px] select-none"
                role="group"
                aria-label="Interactive body map"
                aria-describedby={mapLegendId}
              >
                <defs>
                  <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
                    <stop
                      offset="0%"
                      stopColor={isAyurvedic ? "#34d399" : "#f43f5e"}
                      stopOpacity="0.6"
                    />
                    <stop
                      offset="100%"
                      stopColor={isAyurvedic ? "#34d399" : "#f43f5e"}
                      stopOpacity="0"
                    />
                  </radialGradient>
                </defs>

                {/* Dynamic Aura Behind Selected Organ */}
                <circle
                  cx={activeOrgan.cx}
                  cy={activeOrgan.cy}
                  r="58"
                  fill={`url(#${glowId})`}
                  className="transition-all duration-500"
                />

                {/* Stylized Human Body Silhouette */}
                <g
                  fill={isAyurvedic ? "rgba(16, 185, 129, 0.07)" : "rgba(244, 63, 94, 0.07)"}
                  stroke={isAyurvedic ? "#34d399" : "#fb7185"}
                  strokeOpacity="0.45"
                  strokeWidth="2"
                >
                  {/* Head */}
                  <circle cx="150" cy="60" r="28" />
                  {/* Neck */}
                  <rect x="140" y="88" width="20" height="16" rx="4" />
                  {/* Torso & Arms */}
                  <path d="M105 104 C90 104 82 118 82 135 L82 205 C82 212 92 212 95 205 L98 140 L108 140 L112 225 L188 225 L192 140 L202 140 L205 205 C208 212 218 212 218 205 L218 135 C218 118 210 104 195 104 Z" />
                  {/* Legs & Feet */}
                  <path d="M114 225 L120 325 L112 338 L142 338 L144 245 L156 245 L158 338 L188 338 L180 325 L186 225 Z" />
                </g>

                {/* Decorative centerline */}
                <line
                  x1="150"
                  y1="40"
                  x2="150"
                  y2="335"
                  stroke={isAyurvedic ? "#e5c17b" : "#f43f5e"}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.5"
                />

                <path
                  data-foot-eye-illustration=""
                  d="M150 330 C95 260 95 120 132 60"
                  fill="none"
                  stroke={isAyurvedic ? "#34d399" : "#fb7185"}
                  strokeWidth={highlightsFootLink ? 2.5 : 1}
                  strokeDasharray="3 5"
                  opacity={highlightsFootLink ? 0.85 : 0.2}
                  aria-hidden="true"
                />

                {/* Interactive Organ Nodes */}
                {BIO_SYSTEMS.map((sys, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <g
                      key={sys.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      aria-label={sys.name}
                      onClick={() => handleSelectOrgan(idx)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleSelectOrgan(idx);
                        }
                      }}
                      className="group cursor-pointer focus:outline-none"
                    >
                      <circle cx={sys.cx} cy={sys.cy} r="10.5" fill="transparent" strokeWidth="2" className="group-focus-visible:stroke-white" />
                      {isSelected && (
                        <circle
                          cx={sys.cx}
                          cy={sys.cy}
                          r="16"
                          fill="none"
                          stroke={isAyurvedic ? "#e5c17b" : "#f43f5e"}
                          strokeWidth="2"
                          opacity="0.8"
                        />
                      )}
                      <circle
                        cx={sys.cx}
                        cy={sys.cy}
                        r={isSelected ? "9" : "6.5"}
                        fill={
                          isSelected
                            ? isAyurvedic
                              ? "#e5c17b"
                              : "#f43f5e"
                            : "#ffffff"
                        }
                        stroke="#070d0a"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
              <p id={mapLegendId} className="text-center text-xs leading-relaxed text-white/65">
                The dashed curve illustrates a traditional association between foot massage and vision.
              </p>
            </div>

            <section aria-labelledby={demoHeadingId} className="z-10 space-y-3 rounded-2xl border border-white/10 bg-black/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h2 id={demoHeadingId} className="text-[11px] font-bold uppercase tracking-wider text-white/75">Bio-telemetry demo</h2>
                <span className="text-xs font-semibold text-[#e5c17b]">Example time · {activeOrgan.demo.time}</span>
              </div>
              <p className="text-xs leading-relaxed text-white/65">The original meters animate using fixed, fictional scores from the prototype.</p>
              {DEMO_METER_LABELS.map((label, index) => {
                const value = activeOrgan.demo[mode][index];
                return (
                  <div key={label}>
                    <div aria-hidden="true" className="mb-1 flex justify-between gap-2 text-xs font-bold text-white/85">
                      <span>{label}</span>
                      <span className={isAyurvedic ? "text-emerald-300" : "text-rose-300"}>{value}%</span>
                    </div>
                    <div role="meter" aria-label={`${label} demo score`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={`${value} percent, fictional demo score`} className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500 ${meterColor}`} style={{ width: `${value}%` }} />
                    </div>
                  </div>
                );
              })}
            </section>

            <div className="z-10 mt-3 space-y-2.5 rounded-2xl border border-white/10 bg-black/40 p-4">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-white/70">Study topics</h2>
              <ul className="space-y-2.5">
                {BIO_TOPICS.map(({ id, label }) => {
                  const featured = activeOrgan.topics.includes(id);
                  return (
                    <li key={id}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-white/85">{label}</span>
                        {featured && <span className={isAyurvedic ? "text-emerald-300" : "text-rose-300"}>In this view</span>}
                      </div>
                      <div aria-hidden="true" className={`h-1.5 rounded-full ${featured ? meterColor : "bg-white/10"}`} />
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* -------------------------------------------------------
              RIGHT COLUMN (7 COLS): HABIT SWITCHER & CLINICAL IMPACT
              ------------------------------------------------------- */}
          <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-white/15 bg-[#101a14] p-4 sm:p-8 lg:col-span-7">
            <div>
              {/* Top Organ Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#e5c17b] block">
                    {activeOrgan.timeWindow} • {activeOrgan.sanskrit}
                  </span>
                  <h2 aria-live="polite" className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                    {String(selectedIndex + 1).padStart(2, "0")}. {activeOrgan.name}
                  </h2>
                </div>

                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                   Tap Switch Below to Compare
                </span>
              </div>

              <div role="group" aria-label="Compare perspectives" className="my-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/50 p-1.5 sm:gap-3">
                <button
                  type="button"
                  aria-pressed={!isAyurvedic}
                  onClick={() => setMode("modern")}
                  className={`flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-3.5 text-xs font-extrabold uppercase tracking-wide transition-all sm:gap-2 sm:px-4 sm:text-sm ${
                    !isAyurvedic
                      ? "bg-rose-600 text-white shadow-lg"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Brain className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                  <span>Modern habits</span>
                </button>

                <button
                  type="button"
                  aria-pressed={isAyurvedic}
                  onClick={() => setMode("ayurvedic")}
                  className={`flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-3.5 text-xs font-extrabold uppercase tracking-wide transition-all sm:gap-2 sm:px-4 sm:text-sm ${
                    isAyurvedic
                      ? "bg-emerald-500 text-slate-950 shadow-lg"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <CheckCircle2 className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                  <span>Ayurvedic routine</span>
                </button>
              </div>

              <div
                className={`space-y-4 rounded-2xl border p-4 transition-all duration-300 sm:p-6 ${
                  isAyurvedic
                    ? "bg-emerald-950/30 border-emerald-500/40"
                    : "bg-rose-950/30 border-rose-500/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`text-[11px] font-extrabold uppercase tracking-widest block mb-1 ${
                        isAyurvedic ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {isAyurvedic ? "Classical description" : "Modern evidence"}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                      {activeData.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-white/65 mt-0.5">
                      {activeData.subtitle}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#e5c17b] block mb-1">
                    {isAyurvedic ? "What the tradition describes" : "What research shows"}
                  </span>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    {activeData.explanation}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm font-bold">
                    <Activity
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 ${
                        isAyurvedic ? "text-emerald-400" : "text-rose-400"
                      }`}
                    />
                    <span>{activeData.takeaway}</span>
                  </div>

                  {isAyurvedic && activeOrgan.ayurvedic.verse && (
                    <span lang="sa" className="text-xs font-bold text-[#e5c17b] italic">
                      &ldquo;{activeOrgan.ayurvedic.verse}&rdquo;
                    </span>
                  )}
                </div>

                <div className="border-t border-white/10 pt-3">
                  <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-white/75">Sources</h4>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {activeData.references.map(({ href, label }) => (
                      <li key={href}><a href={href} className="inline-flex min-h-8 items-center text-sm font-semibold text-[#e5c17b] underline underline-offset-4">{label}</a></li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Step Controls (Cycle through all 6 Organ Nodes) */}
            <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  handleSelectOrgan(
                    selectedIndex === 0
                      ? BIO_SYSTEMS.length - 1
                      : selectedIndex - 1
                  )
                }
                className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all"
              >
                <ArrowLeft className="w-4 h-4" /> Previous Organ
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/atreya"
                  className="px-4 py-3 rounded-xl border border-[#e5c17b]/40 text-[#e5c17b] hover:bg-[#e5c17b]/10 text-xs sm:text-sm font-bold transition-all"
                >
                  Full Global Hub
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    handleSelectOrgan((selectedIndex + 1) % BIO_SYSTEMS.length)
                  }
                  className="px-6 py-3 rounded-xl bg-[#e5c17b] hover:bg-[#f3d99f] text-[#0c1610] font-black text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-all shadow-md"
                >
                  <span>
                    Next Organ ({BIO_SYSTEMS[(selectedIndex + 1) % BIO_SYSTEMS.length].name})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
