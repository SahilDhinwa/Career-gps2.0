"use client";

import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import type { AdminConditionDirectory as Directory } from "../../data/diagnosis/serverDatabase";

const fieldClass = "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950";
const statusLabels = { research: "Research matcher", archived: "Archived record" };

export default function AdminConditionDirectory() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section aria-labelledby="admin-condition-directory" className="mt-6 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1915]">
      <h2 id="admin-condition-directory">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="admin-condition-directory-content"
          onClick={() => setIsOpen((value) => !value)}
          className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold sm:px-5"
        >
          <span className="flex items-center gap-2"><List className="h-5 w-5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" /> All conditions</span>
          <ChevronDown className={`h-4 w-4 shrink-0 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h2>
      <div id="admin-condition-directory-content" hidden={!isOpen}>
        {isOpen && <ConditionList />}
      </div>
    </section>
  );
}

function ConditionList() {
  const [directory, setDirectory] = useState<Directory | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [bodyArea, setBodyArea] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/clinical/condition-directory", {
      cache: "no-store", credentials: "same-origin", signal: controller.signal,
    }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (!controller.signal.aborted) setDirectory(result);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setError(error instanceof Error && error.message ? error.message : "Unable to load the condition directory.");
      }
    });

    return () => controller.abort();
  }, [attempt]);

  if (!directory) {
    return <div className="px-4 pb-5 text-sm sm:px-5">
      {error ? <div role="alert">{error} <button type="button" className="font-bold underline" onClick={() => { setError(""); setAttempt((value) => value + 1); }}>Retry</button></div>
        : <p role="status">Loading condition directory…</p>}
    </div>;
  }

  const query = search.trim().toLowerCase();
  const results = directory.conditions.filter((condition) =>
    (!bodyArea || condition.cluster === bodyArea) &&
    (!status || condition.status === status) &&
    `${condition.name} ${condition.hindiName}`.toLowerCase().includes(query),
  );

  return (
    <div className="border-t border-slate-200 p-4 dark:border-slate-800 sm:p-5">
      <p className="text-sm text-slate-600 dark:text-slate-300">Browse research patterns and archived records. Archived records are excluded from matching.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <label className="min-w-0 text-sm font-semibold">Search conditions
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} className={`${fieldClass} mt-1`} />
        </label>
        <label className="min-w-0 text-sm font-semibold">Condition body area
          <select value={bodyArea} onChange={(event) => setBodyArea(event.target.value)} className={`${fieldClass} mt-1`}>
            <option value="">All body areas</option>
            {directory.bodyAreas.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">Record status
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={`${fieldClass} mt-1`}>
            <option value="">All records</option>
            {Object.entries(statusLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="mt-4 text-sm text-slate-600 dark:text-slate-300">{results.length ? `${results.length} of ${directory.conditions.length} conditions` : "No conditions match these filters."}</p>
      {results.length > 0 && <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((condition) => (
          <li key={condition.id} className="min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-800">
            <p className="break-words font-semibold">{condition.name}</p>
            {condition.hindiName && <p lang="hi" className="mt-0.5 break-words text-slate-600 dark:text-slate-300">{condition.hindiName}</p>}
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {directory.bodyAreas.find(({ id }) => id === condition.cluster)?.name} · {statusLabels[condition.status]}
            </p>
          </li>
        ))}
      </ul>}
    </div>
  );
}
