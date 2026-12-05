
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Filter,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

import type { SystemClusterId } from "../../data/diagnosisDatabase";
import type { PublicDiseaseProfile } from "../../data/diagnosis/publicDatabase";

import {
  CLINICAL_SAFETY_ALERTS,
  CLINICAL_SAFETY_NOTICE,
} from "../../data/diagnosis/clinicalSafety";

type PublicFilter = {
  id: string;
  label: string;
  hindi: string;
  cluster: SystemClusterId;
  category: "symptom" | "upashaya" | "pariksha";
};

type PublicReference = {
  id: string;
  sourceTitle: string;
  sourceUrl: string;
  locator: string;
  finding: string;
  safetyNote: string;
  status: string;
  tradition: "classical_ayurveda" | "modern_clinical";
};

interface DiagnosisHubClientProps {
  diseases: PublicDiseaseProfile[];
  evidenceConditions: PublicDiseaseProfile[];
  filters: PublicFilter[];
  references?: Record<string, PublicReference[]>;
}

const RESULT_PAGE_SIZE = 8;

const SIMPLE_CLUSTERS: {
  id: SystemClusterId;
  label: string;
}[] = [
  {
    id: "all",
    label: "ALL AREAS",
  },
  {
    id: "joints",
    label: "JOINTS & NERVES (जोड़ एवं वात)",
  },
  {
    id: "gi",
    label: "STOMACH & ACIDITY (पेट एवं पाचन)",
  },
  {
    id: "fever",
    label: "FEVER / JWARA (बुखार)",
  },
  {
    id: "respiratory",
    label: "BREATHING & CHEST (श्वसन)",
  },
  {
    id: "head",
    label: "HEAD & NEUROLOGY (सिर)",
  },
  {
    id: "skin",
    label: "SKIN & NAILS (त्वचा)",
  },
  {
    id: "urinary",
    label: "URINARY (मूत्र)",
  },
  {
    id: "cardiometabolic",
    label: "HEART & METABOLIC (हृदय)",
  },
];

function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const url = new URL(value);

    return url.protocol === "https:" ||
      url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function PublicEvidencePanel({
  references,
}: {
  references: PublicReference[];
}) {
  if (references.length === 0) {
    return (
      <p className="rounded-lg border border-neutral-200 p-3 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
        No public source-linked findings are available
        for this entry. Clinical verification is still
        required.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {references.map((reference) => {
        const url = safeHttpUrl(reference.sourceUrl);

        return (
          <article
            key={reference.id}
            className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-700"
          >
            <p className="text-xs font-bold text-neutral-900 dark:text-white">
              {reference.sourceTitle}
            </p>

            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {reference.tradition ===
              "classical_ayurveda"
                ? "Classical textual reference"
                : "Modern clinical reference"}

              {" · "}

              {reference.status.replace(/_/g, " ")}
            </p>

            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {reference.locator}
            </p>

            <p className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
              {reference.finding}
            </p>

            <p className="rounded-lg bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950 dark:bg-amber-950/20 dark:text-amber-300">
              {reference.safetyNote}
            </p>

            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 hover:underline dark:text-violet-400"
              >
                Read source
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </article>
        );
      })}

      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
        Source-linked findings are not
        clinician-approved diagnostic or treatment
        recommendations.
      </p>
    </div>
  );
}

export default function DiagnosisHubClient({
  diseases,
  evidenceConditions,
  filters,
  references = {},
}: DiagnosisHubClientProps) {
  const [libraryMode, setLibraryMode] = useState<
    "evidence" | "classical"
  >("evidence");

  const [selectedCluster, setSelectedCluster] =
    useState<SystemClusterId>("all");

  const [selectedFilters, setSelectedFilters] =
    useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState("");

  const [strictMode, setStrictMode] = useState(true);

  const [expandedEvidenceId, setExpandedEvidenceId] =
    useState<string | null>(null);

  const [visibleCount, setVisibleCount] = useState(
    RESULT_PAGE_SIZE
  );

  const resetExpandedPanels = () => {
    setExpandedEvidenceId(null);
  };

  const toggleFilter = (id: string) => {
    setSelectedFilters((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );

    resetExpandedPanels();
  };

  const clearAll = () => {
    setSelectedFilters([]);
    setSearchQuery("");
    resetExpandedPanels();
  };

  const resetEntireSearch = () => {
    setSelectedCluster("all");
    setSelectedFilters([]);
    setSearchQuery("");
    setStrictMode(true);
    resetExpandedPanels();
  };

  const switchLibrary = (
    mode: "evidence" | "classical"
  ) => {
    setLibraryMode(mode);
    setSelectedCluster("all");
    setSelectedFilters([]);
    setSearchQuery("");
    setStrictMode(true);
    resetExpandedPanels();
  };

  const handleClusterSelect = (
    id: SystemClusterId
  ) => {
    setSelectedCluster(id);
    setSelectedFilters([]);
    resetExpandedPanels();
  };

  const { symptomRow, reliefAndSignRow } = useMemo(
    () => {
      const relevant = filters.filter(
        (filter) =>
          selectedCluster === "all" ||
          filter.cluster === selectedCluster ||
          filter.cluster === "all"
      );

      return {
        symptomRow: relevant.filter(
          (filter) =>
            filter.category === "symptom"
        ),

        reliefAndSignRow: relevant.filter(
          (filter) =>
            filter.category === "upashaya" ||
            filter.category === "pariksha"
        ),
      };
    },
    [filters, selectedCluster]
  );

  const activeDiseases =
    libraryMode === "evidence"
      ? evidenceConditions
      : diseases;

  const filteredDiseases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeDiseases.filter((disease) => {
      if (
        selectedCluster !== "all" &&
        disease.cluster !== selectedCluster
      ) {
        return false;
      }

      if (query) {
        const searchableText = [
          disease.sanskritName,
          disease.hindiName,
          disease.summary,
          ...disease.commonSymptoms,
          ...disease.keywords,
        ]
          .join(" ")
          .toLowerCase();

        if (!searchableText.includes(query)) {
          return false;
        }
      }

      if (selectedFilters.length === 0) {
        return true;
      }

      const matchingCount = selectedFilters.filter(
        (filterId) =>
          disease.matchingFilterIds.includes(
            filterId
          )
      ).length;

      return strictMode
        ? matchingCount === selectedFilters.length
        : matchingCount > 0;
    });
  }, [
    activeDiseases,
    selectedCluster,
    selectedFilters,
    searchQuery,
    strictMode,
  ]);

  useEffect(() => {
    setVisibleCount(RESULT_PAGE_SIZE);
  }, [
    libraryMode,
    selectedCluster,
    selectedFilters,
    searchQuery,
    strictMode,
  ]);

  const visibleDiseases = filteredDiseases.slice(
    0,
    visibleCount
  );

  const handleShareWhatsApp = (
    disease: PublicDiseaseProfile
  ) => {
    const message = [
      "*ATREYA MED — Educational Clinical Reference*",
      "",
      `*Condition:* ${disease.sanskritName}`,
      `*Hindi name:* ${disease.hindiName}`,
      "",
      disease.kind === "evidence_backed"
        ? "*Library:* Evidence-backed clinical topic"
        : "*Library:* Classical comparison reference",
      "",
      "This is an educational reference, not a confirmed diagnosis.",
      disease.kind === "classical_reference"
        ? "Classical Ayurvedic conditions are not automatically equivalent to modern medical diagnoses."
        : "Symptoms overlap across many conditions and require clinical assessment.",
      "Clinical interpretation requires qualified healthcare professionals.",
      "Investigation and treatment recommendations are not provided.",
    ].join("\n");

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        message
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-24 text-[#111827] transition-colors duration-300 dark:bg-[#0B0F0E] dark:text-[#F3F4F6]">
      {/* TOP NAVIGATION */}
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pb-2 pt-6 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white sm:text-sm"
        >
          Back to Home
        </Link>

        {(selectedCluster !== "all" ||
          selectedFilters.length > 0 ||
          searchQuery.trim() !== "" ||
          !strictMode) && (
          <button
            type="button"
            onClick={resetEntireSearch}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:underline dark:text-violet-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset all filters
          </button>
        )}
      </div>

      {/* HEADER */}
      <header className="mx-auto max-w-3xl px-4 pb-8 pt-6 text-center sm:px-6">
        <span className="mb-5 inline-block rounded-full border border-violet-200 bg-violet-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-800 dark:border-violet-800/60 dark:bg-violet-950/60 dark:text-violet-300">
          EDUCATIONAL CLINICAL REFERENCE
        </span>

        <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-neutral-900 dark:text-white sm:text-5xl">
          Ayurvedic Clinical Reference &amp;
          Differential Diagnosis Explorer.
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-sm">
          Explore classical Ayurvedic conditions and
          educational database associations.
          Results are not diagnoses and require
          independent clinical verification.
        </p>
      </header>

      <div data-page-main="" className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* CLINICAL SAFETY */}
        <section
          role="note"
          aria-label="Clinical safety information"
          className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
              aria-hidden="true"
            />

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                Clinical Reference — Safety Notice
              </h2>

              <p className="text-xs leading-relaxed text-amber-950 dark:text-amber-200">
                {CLINICAL_SAFETY_NOTICE}
              </p>

              <details className="text-xs text-amber-950 dark:text-amber-200">
                <summary className="cursor-pointer font-bold">
                  View critical clinical warning signs
                </summary>

                <div className="mt-3 space-y-3">
                  {CLINICAL_SAFETY_ALERTS.map(
                    (alert) => (
                      <div key={alert.id}>
                        <p className="font-bold">
                          {alert.urgency === "emergency"
                            ? "EMERGENCY"
                            : "URGENT"}
                          {" — "}
                          {alert.title}
                        </p>

                        <p className="mt-1 leading-relaxed">
                          {alert.description}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* LIBRARY MODE */}
        <section className="mb-6 grid gap-3 rounded-2xl border border-neutral-200/90 bg-white p-3 shadow-xs dark:border-neutral-800 dark:bg-[#141917] sm:grid-cols-2">
          <button
            type="button"
            onClick={() => switchLibrary("evidence")}
            aria-pressed={libraryMode === "evidence"}
            className={`rounded-xl border p-4 text-left transition-all ${
              libraryMode === "evidence"
                ? "border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-600/10 dark:bg-violet-950/30 dark:text-violet-200"
                : "border-neutral-200 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300"
            }`}
          >
            <span className="block text-sm font-extrabold">
              Evidence-backed conditions
            </span>
            <span className="mt-1 block text-xs leading-relaxed opacity-75">
              {evidenceConditions.length} modern clinical topics with guideline or public-health sources.
            </span>
          </button>

          <button
            type="button"
            onClick={() => switchLibrary("classical")}
            aria-pressed={libraryMode === "classical"}
            className={`rounded-xl border p-4 text-left transition-all ${
              libraryMode === "classical"
                ? "border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-600/10 dark:bg-violet-950/30 dark:text-violet-200"
                : "border-neutral-200 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300"
            }`}
          >
            <span className="block text-sm font-extrabold">
              Classical comparison library
            </span>
            <span className="mt-1 block text-xs leading-relaxed opacity-75">
              {diseases.length} Ayurvedic entries kept separate because modern equivalence remains under review.
            </span>
          </button>
        </section>

        {/* MATCHING MODES */}
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setStrictMode(true);
              resetExpandedPanels();
            }}
            aria-pressed={strictMode}
            className={`rounded-xl border px-5 py-2.5 text-xs font-bold transition-all sm:text-sm ${
              strictMode
                ? "border-neutral-900 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "border-neutral-300 bg-white text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
            }`}
          >
            Strict Funnel (Matches All Selected)
          </button>

          <button
            type="button"
            onClick={() => {
              setStrictMode(false);
              resetExpandedPanels();
            }}
            aria-pressed={!strictMode}
            className={`rounded-xl border px-5 py-2.5 text-xs font-bold transition-all sm:text-sm ${
              !strictMode
                ? "border-neutral-900 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "border-neutral-300 bg-white text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
            }`}
          >
            Broad Match (Matches Any Symptom)
          </button>
        </div>

        <p className="mb-6 text-xs text-neutral-600 dark:text-neutral-400 sm:text-sm">
          Select a body area and symptoms to explore
          database matches. Strict and broad modes
          are matching rules, not validated clinical
          diagnostic algorithms.
        </p>

        {/* FILTER PANEL */}
        <section className="mb-8 space-y-5 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-[#141917] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 sm:text-sm">
              <Filter className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />

              <span>
                Filter by body area, main symptom,
                relief trigger, and keyword
              </span>
            </p>

            {selectedFilters.length > 0 && (
              <span className="shrink-0 text-xs font-bold text-violet-700 dark:text-violet-400">
                {selectedFilters.length} selected
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-2 text-xs font-bold text-neutral-800 dark:text-neutral-200">
              <span className="block">Body area</span>
              <span className="relative block">
                <select
                  value={selectedCluster}
                  onChange={(event) =>
                    handleClusterSelect(
                      event.target.value as SystemClusterId
                    )
                  }
                  className="w-full appearance-none rounded-xl border border-neutral-300 bg-white px-3 py-3 pr-9 text-sm font-medium text-neutral-900 focus:border-violet-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                >
                  {SIMPLE_CLUSTERS.map((cluster) => (
                    <option key={cluster.id} value={cluster.id}>
                      {cluster.label}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              </span>
            </label>

            <label className="space-y-2 text-xs font-bold text-neutral-800 dark:text-neutral-200">
              <span className="block">Main symptom</span>
              <span className="relative block">
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value) {
                      toggleFilter(event.target.value);
                    }
                  }}
                  className="w-full appearance-none rounded-xl border border-neutral-300 bg-white px-3 py-3 pr-9 text-sm font-medium text-neutral-900 focus:border-violet-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                >
                  <option value="">Add a symptom</option>
                  {symptomRow.map((filter) => (
                    <option
                      key={filter.id}
                      value={filter.id}
                      disabled={selectedFilters.includes(filter.id)}
                    >
                      {filter.label}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              </span>
            </label>

            <label className="space-y-2 text-xs font-bold text-neutral-800 dark:text-neutral-200">
              <span className="block">Relief, trigger or observed sign</span>
              <span className="relative block">
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value) {
                      toggleFilter(event.target.value);
                    }
                  }}
                  className="w-full appearance-none rounded-xl border border-neutral-300 bg-white px-3 py-3 pr-9 text-sm font-medium text-neutral-900 focus:border-violet-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                >
                  <option value="">Add a pattern or sign</option>
                  {reliefAndSignRow.map((filter) => (
                    <option
                      key={filter.id}
                      value={filter.id}
                      disabled={selectedFilters.includes(filter.id)}
                    >
                      {filter.label}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              </span>
            </label>

            <label htmlFor="diagnosis-search" className="space-y-2 text-xs font-bold text-neutral-800 dark:text-neutral-200">
              <span className="block">Keyword</span>
              <span className="relative flex items-center">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-400" />
                <input
                  id="diagnosis-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    resetExpandedPanels();
                  }}
                  placeholder={
                    libraryMode === "evidence"
                      ? "e.g. wheeze, migraine, UTI"
                      : "e.g. Amavata, Jwara"
                  }
                  className="w-full rounded-xl border border-neutral-300 bg-white py-3 pl-10 pr-3 text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:border-violet-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                />
              </span>
            </label>
          </div>

          {selectedFilters.length > 0 && (
            <div className="border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <div className="flex flex-wrap items-center gap-2">
                {selectedFilters.map((filterId) => {
                  const filter = filters.find(
                    (item) => item.id === filterId
                  );
                  if (!filter) return null;

                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => toggleFilter(filter.id)}
                      aria-label={`Remove ${filter.label}`}
                      className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-900 dark:border-violet-900 dark:bg-violet-950/30 dark:text-violet-200"
                    >
                      {filter.label}
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={clearAll}
                  className="rounded-full px-3 py-1.5 text-xs font-bold text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-300"
                >
                  Clear selected filters
                </button>
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Add multiple symptoms or patterns without placing every option on the page. Results update immediately; filters support exploration and do not calculate a diagnosis.
          </p>
        </section>

        {/* RESULTS COUNT */}
        <div className="mb-4">
          <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 sm:text-sm">
            {filteredDiseases.length}{" "}
            {filteredDiseases.length === 1
              ? "educational topic matched — diagnosis not confirmed"
              : "educational topics matched — not confirmed diagnoses"}
          </p>
        </div>

        <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
          <h2 className="text-base font-extrabold text-neutral-900 dark:text-white sm:text-lg">
            {libraryMode === "evidence"
              ? "Evidence-backed clinical topics"
              : "Classical comparison references"}
          </h2>

          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            {filteredDiseases.length} results
          </span>
        </div>

        {/* EMPTY STATE */}
        {filteredDiseases.length === 0 ? (
          <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-8 text-center dark:border-neutral-800 dark:bg-[#141917]">
            <p className="text-base font-bold text-neutral-900 dark:text-white">
              No database candidate matches the
              current selection.
            </p>

            <p className="mx-auto max-w-md text-xs text-neutral-500 sm:text-sm">
              Try Broad Match or remove a filter.
              No match does not exclude any
              medical condition.
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStrictMode(false);
                  resetExpandedPanels();
                }}
                className="rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white"
              >
                Switch to Broad Match
              </button>

              <button
                type="button"
                onClick={clearAll}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-bold dark:border-neutral-700"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          /* DISEASE CARDS */
          <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visibleDiseases.map((disease) => {
              const isEvidenceExpanded =
                expandedEvidenceId === disease.id;

              const diseaseReferences =
                references[disease.id] ?? [];

              return (
                <article
                  key={disease.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-2xs transition-all dark:bg-[#141917] ${
                    filteredDiseases.length === 1
                      ? "border-[#7C3AED] ring-2 ring-[#7C3AED]/15 md:col-span-2"
                      : "border-neutral-200/90 hover:border-neutral-300 dark:border-neutral-800"
                  }`}
                >
                  <div>
                    {/* CONDITION NAME */}
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        {disease.kind === "evidence_backed"
                          ? "EVIDENCE-BACKED TOPIC"
                          : "CLASSICAL REFERENCE"}
                      </span>
                    </div>

                    <h3 className="mb-3 text-lg font-extrabold leading-snug text-neutral-900 dark:text-white sm:text-xl">
                      {disease.sanskritName}
                    </h3>

                    {/* REVIEW STATUS */}
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-bold ${
                        disease.kind === "evidence_backed"
                          ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        <ShieldAlert className="h-3 w-3" />
                        {disease.kind === "evidence_backed"
                          ? "Source-linked clinical topic"
                          : "Clinical review required"}
                      </span>

                      <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400">
                        {disease.hindiName}
                      </span>
                    </div>

                    {/* SAFE PUBLIC DESCRIPTION */}
                    <p className="mb-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-sm">
                      {disease.summary}
                    </p>

                    {disease.commonSymptoms.length > 0 && (
                      <div className="mb-4">
                        <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-neutral-700 dark:text-neutral-200">
                          Common symptom pattern
                        </h4>
                        <ul className="space-y-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-sm">
                          {disease.commonSymptoms.map((symptom) => (
                            <li key={symptom} className="flex gap-2">
                              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                              <span>{symptom}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {disease.redFlags.length > 0 && (
                      <div className="mb-4 rounded-lg border border-red-200 bg-red-50/80 p-3 text-xs leading-relaxed text-red-950 dark:border-red-950 dark:bg-red-950/20 dark:text-red-200">
                        <strong>Seek timely care:</strong>{" "}
                        {disease.redFlags.join(" ")}
                      </div>
                    )}

                    {/* SAFETY REMINDER */}
                    <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] leading-relaxed text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
                      <strong>Clinical verification required.</strong>{" "}
                      This symptom match is educational, not a confirmed diagnosis. Investigation and treatment decisions require qualified clinical assessment.
                      {disease.kind === "classical_reference" &&
                        " Classical and modern conditions must not be assumed equivalent."}
                    </div>

                    {/* PUBLIC EVIDENCE */}
                    <div className="mb-4 border-t border-neutral-200 pt-4 dark:border-neutral-800">
                      <button
                        type="button"
                        aria-expanded={
                          isEvidenceExpanded
                        }
                        aria-controls={
                          `evidence-${disease.id}`
                        }
                        onClick={() =>
                          setExpandedEvidenceId(
                            (current) =>
                              current === disease.id
                                ? null
                                : disease.id
                          )
                        }
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-left text-xs font-bold text-violet-900 hover:bg-violet-100 dark:border-violet-900 dark:bg-violet-950/30 dark:text-violet-300"
                      >
                        <span className="inline-flex items-center gap-2">
                          <BookOpen className="h-4 w-4" />
                          Clinical Evidence &amp;
                          References
                        </span>

                        {isEvidenceExpanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        )}
                      </button>

                      {isEvidenceExpanded && (
                        <div
                          id={`evidence-${disease.id}`}
                          className="mt-4"
                        >
                          <PublicEvidencePanel
                            references={
                              diseaseReferences
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SHARE */}
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleShareWhatsApp(
                          disease
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-neutral-800 hover:text-[#7C3AED] dark:text-neutral-200"
                    >
                      Share Educational Note
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filteredDiseases.length && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((count) =>
                    count + RESULT_PAGE_SIZE
                  )
                }
                className="rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-bold text-neutral-900 hover:border-violet-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              >
                Show {Math.min(
                  RESULT_PAGE_SIZE,
                  filteredDiseases.length - visibleCount
                )} more topics
              </button>
            </div>
          )}
          </>
        )}
      </div>
    </div>
  );
}
