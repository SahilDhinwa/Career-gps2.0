"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import {
  CheckCircle2, ChevronDown, ChevronUp, ClipboardCheck, Clock3,
  Filter, RotateCcw, Search, ShieldAlert, Stethoscope, X, XCircle,
} from "lucide-react";
import type { SymptomFilter, SystemClusterId } from "../../data/diagnosisDatabase";
import type { ClinicalResearchCatalog } from "../../data/diagnosis/researchCatalog";
import { CLINICAL_SAFETY_ALERTS } from "../../data/diagnosis/clinicalSafety";
import { CLINICAL_LEGAL_NOTICE_VERSION, CLINICAL_RESEARCH_BOUNDARIES } from "../../lib/clinical/legal";
import { isCodedPatientReference } from "../../lib/clinical/patient-reference";
import AdminConditionDirectory from "./AdminConditionDirectory";

type Candidate = {
  id: string; name: string; hindiName: string; fitScore: number;
  matchedFilterIds: string[]; rationale: string[]; redFlags: string[];
  unmatchedSelectedFilterIds: string[];
  engineVersion: string;
};
type ResearchCase = {
  id: string; caseCode: string; patientReference: string;
  suggestedConditionName: string; fitScore: number;
  outcome: "pending" | "confirmed" | "rejected";
  finalDiagnosis?: string | null; testsPerformed?: string | null;
};
type AccessState = {
  authenticated: boolean; status: string; applicantType?: string | null;
  accessMode?: string; displayName?: string | null; error?: string; isAdmin?: boolean;
  catalog?: ClinicalResearchCatalog;
};
type EngineResponse = { candidate: Candidate | null; insufficientReason: string | null };

const CLUSTERS: { id: Exclude<SystemClusterId, "all">; label: string }[] = [
  { id: "joints", label: "Joints, spine, feet & nerves" },
  { id: "gi", label: "Stomach, digestion & bowel" },
  { id: "fever", label: "Fever & systemic illness" },
  { id: "respiratory", label: "Nose, breathing & chest" },
  { id: "head", label: "Headache, dizziness, sinuses & neurology" },
  { id: "skin", label: "Skin & nails" },
  { id: "urinary", label: "Urinary system" },
  { id: "cardiometabolic", label: "Heart, blood & metabolism" },
];

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "same-origin", cache: "no-store", ...options,
    headers: { ...(options?.body ? { "Content-Type": "application/json" } : {}), ...options?.headers },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || `Request failed (${response.status}).`);
  return result as T;
}

export default function DiagnosisHubClient() {
  const [access, setAccess] = useState<AccessState | null>(null);
  const [cases, setCases] = useState<ResearchCase[]>([]);
  const [cluster, setCluster] = useState<Exclude<SystemClusterId, "all"> | "">("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [safetyAlertIds, setSafetyAlertIds] = useState<string[]>([]);
  const [optionSearch, setOptionSearch] = useState("");
  const [lookup, setLookup] = useState<{ key: string; result?: EngineResponse; error?: string } | null>(null);
  const [retry, setRetry] = useState(0);
  const [patientName, setPatientName] = useState("");
  const [privateNames, setPrivateNames] = useState<Record<string, string>>({});
  const privateNamesGeneration = useRef(0);
  const accessRequest = useRef<AbortController | null>(null);
  const [patientReference, setPatientReference] = useState("");
  const [caseStarted, setCaseStarted] = useState(false);
  const [researchConsent, setResearchConsent] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [caseMessage, setCaseMessage] = useState("");
  const [queueError, setQueueError] = useState("");
  const [expandedEvidence, setExpandedEvidence] = useState(false);
  const [resolvingCase, setResolvingCase] = useState<string | null>(null);
  const [outcomeDraft, setOutcomeDraft] = useState({ finalDiagnosis: "", testsPerformed: "", confirmationBasis: "test_results" });
  const [researchAttestation, setResearchAttestation] = useState(false);

  const reset = useCallback(() => {
    setCluster(""); setSelectedFilters([]); setOptionSearch(""); setLookup(null);
    setSafetyAlertIds([]);
    setCaseStarted(false); setPatientName(""); setPatientReference(""); setResearchConsent(false);
    setCaseMessage(""); setExpandedEvidence(false);
  }, []);

  const clearPrivateNames = useCallback(() => {
    privateNamesGeneration.current += 1;
    setPatientName("");
    setPrivateNames({});
  }, []);

  useEffect(() => {
    const clearBeforeLeaving = () => flushSync(clearPrivateNames);
    window.addEventListener("pagehide", clearBeforeLeaving);
    return () => {
      window.removeEventListener("pagehide", clearBeforeLeaving);
    };
  }, [clearPrivateNames]);

  const loadCases = useCallback(async () => {
    const signal = accessRequest.current?.signal;
    setQueueError("");
    try {
      const result = await requestJson<{ cases: ResearchCase[] }>("/api/clinical/cases", { signal });
      if (!signal?.aborted) setCases(result.cases);
    } catch (error) {
      if (!signal?.aborted) setQueueError(error instanceof Error ? error.message : "Unable to load research cards.");
    }
  }, []);

  useEffect(() => {
    const refresh = () => {
      accessRequest.current?.abort();
      const { signal } = accessRequest.current = new AbortController();
      requestJson<AccessState>("/api/clinical/access", { signal })
        .then((result) => {
          if (signal.aborted) return;
          setAccess(result);
          if (result.status === "verified") void loadCases();
        })
        .catch((error) => {
          if (!signal.aborted) setAccess({ authenticated: false, status: "error", error: error.message });
        });
    };
    const sessionChanged = () => {
      flushSync(() => {
        clearPrivateNames();
        reset();
        setAccess(null);
        setCases([]);
        setIsSaving(false);
        setResearchAttestation(false);
        setResolvingCase(null);
        setOutcomeDraft({ finalDiagnosis: "", testsPerformed: "", confirmationBasis: "test_results" });
      });
      refresh();
    };
    refresh();
    window.addEventListener("atreya:session-changed", sessionChanged);
    return () => {
      accessRequest.current?.abort();
      window.removeEventListener("atreya:session-changed", sessionChanged);
    };
  }, [clearPrivateNames, loadCases, reset]);

  const catalogConditions = access?.catalog?.conditions;
  const catalogFilters = access?.catalog?.filters;
  const available = useMemo(() => {
    if (!cluster || !catalogConditions || !catalogFilters) return [];
    const supportedIds = new Set(catalogConditions
      .filter((record) => record.cluster === cluster && record.matchingFilterIds.length >= 2)
      .flatMap((record) => record.matchingFilterIds));
    return catalogFilters.filter((filter) => supportedIds.has(filter.id));
  }, [cluster, catalogConditions, catalogFilters]);
  const symptoms = available.filter((item) => item.category === "symptom");
  const signs = available.filter((item) => item.category !== "symptom");
  const query = optionSearch.trim().toLowerCase();
  const matchesSearch = (filter: SymptomFilter) => query.split(/\s+/).every((word) => `${filter.label} ${filter.hindi}`.toLowerCase().includes(word));
  const hasSymptom = symptoms.some((item) => selectedFilters.includes(item.id));
  const measuredPattern = catalogConditions?.some((condition) => condition.cluster === cluster &&
    condition.requiresSymptom === false && condition.requiredFilterIds?.every((id) => selectedFilters.includes(id)));
  const ready = caseStarted && access?.status === "verified" && researchAttestation && !safetyAlertIds.length && Boolean(cluster) &&
    (hasSymptom || measuredPattern) && selectedFilters.length >= 2;
  const lookupKey = ready ? `${cluster}:${selectedFilters.join(",")}:${retry}` : "";
  const currentLookup = lookupKey && lookup?.key === lookupKey ? lookup : null;
  const candidate = currentLookup?.result?.candidate ?? null;
  const engineMessage = !caseStarted ? "Start a coded case first."
    : safetyAlertIds.length ? "Research matching is paused because an urgent finding is selected."
    : !cluster ? "Choose a body area or system."
    : !hasSymptom && !measuredPattern ? cluster === "cardiometabolic"
      ? "Add a main symptom or record both documented blood-pressure findings."
      : "Add a main symptom to start matching."
    : selectedFilters.length < 2 ? "Add another observed symptom, trigger, relief factor or sign."
    : !currentLookup ? "Checking the selected findings…"
    : currentLookup.error || currentLookup.result?.insufficientReason || "";
  const candidateProfile = catalogConditions?.find((item) => item.id === candidate?.id);
  const pendingCases = cases.filter((item) => item.outcome === "pending");
  const resolvedCases = cases.filter((item) => item.outcome !== "pending");
  const canEnterPrivateName = access?.applicantType === "doctor";
  const privateName = canEnterPrivateName ? patientName.trim() : "";
  const referenceMatchesName = Boolean(privateName) && patientReference.trim().toLowerCase() === privateName.toLowerCase();
  const canStart = (!canEnterPrivateName || Boolean(privateName)) &&
    isCodedPatientReference(patientReference) && !referenceMatchesName && researchAttestation;

  useEffect(() => {
    if (!lookupKey) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      requestJson<EngineResponse>("/api/clinical/diagnose", {
        method: "POST",
        signal: controller.signal,
        body: JSON.stringify({ cluster, selectedFilterIds: selectedFilters, safetyAlertIds, researchAttestation, legalNoticeVersion: CLINICAL_LEGAL_NOTICE_VERSION }),
      }).then((result) => {
        if (!controller.signal.aborted) setLookup({ key: lookupKey, result });
      }).catch((error) => {
        if (!controller.signal.aborted) setLookup({ key: lookupKey, error: error.message });
      });
    }, 400);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cluster, lookupKey, researchAttestation, safetyAlertIds, selectedFilters]);

  const toggle = (id: string) => {
    if (!caseStarted || isSaving || (selectedFilters.length >= 30 && !selectedFilters.includes(id))) return;
    setSelectedFilters((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
    setLookup(null); setCaseMessage(""); setExpandedEvidence(false);
  };
  const selectCluster = (value: Exclude<SystemClusterId, "all"> | "") => {
    if (!caseStarted || isSaving || cluster === value) return;
    setCluster(value);
    setSelectedFilters([]);
    setOptionSearch("");
    setLookup(null);
    setCaseMessage("");
    setExpandedEvidence(false);
  };
  const saveCase = async () => {
    if (!candidate || !cluster || !researchConsent || isSaving || safetyAlertIds.length) return;
    const nameGeneration = privateNamesGeneration.current;
    const signal = accessRequest.current?.signal;
    setIsSaving(true);
    setCaseMessage("");
    try {
      const result = await requestJson<{ case: ResearchCase }>("/api/clinical/cases", {
        method: "POST",
        signal,
        body: JSON.stringify({
          cluster, selectedFilterIds: selectedFilters, safetyAlertIds, candidateId: candidate.id,
          patientReference, researchConsent,
          researchAttestation, legalNoticeVersion: CLINICAL_LEGAL_NOTICE_VERSION,
        }),
      });
      if (signal?.aborted) return;
      setCases((items) => [result.case, ...items]);
      if (privateName && nameGeneration === privateNamesGeneration.current) {
        setPrivateNames((names) => ({ ...names, [result.case.id]: privateName }));
      }
      reset();
      setCaseMessage(`Saved ${result.case.caseCode} to the pending confirmation queue.`);
    } catch (error) {
      if (!signal?.aborted) setCaseMessage(error instanceof Error ? error.message : "Unable to save case.");
    } finally {
      if (!signal?.aborted) setIsSaving(false);
    }
  };

  const recordOutcome = async (caseId: string, outcome: "confirmed" | "rejected") => {
    const signal = accessRequest.current?.signal;
    setCaseMessage("");
    try {
      await requestJson("/api/clinical/cases", {
        method: "PATCH",
        signal,
        body: JSON.stringify({ caseId, outcome, ...outcomeDraft }),
      });
      if (signal?.aborted) return;
      setResolvingCase(null);
      setOutcomeDraft({ finalDiagnosis: "", testsPerformed: "", confirmationBasis: "test_results" });
      setCaseMessage(outcome === "confirmed" ? "Clinician-confirmed outcome recorded." : "Rejected candidate and corrected diagnosis recorded.");
      await loadCases();
    } catch (error) {
      if (!signal?.aborted) setCaseMessage(error instanceof Error ? error.message : "Unable to save outcome.");
    }
  };

  if (!access) return <div data-page-main="" className="flex min-h-[60vh] items-center justify-center bg-[#F6F8F7] text-sm text-slate-600 dark:bg-[#07100D] dark:text-slate-300">Checking verified clinical access…</div>;
  if (access.status !== "verified") return <AccessGate access={access} />;
  if (!access.catalog) return <div data-page-main="" role="alert" className="mx-auto max-w-3xl px-4 py-12">
    The clinical research catalog is temporarily unavailable. <button type="button" onClick={() => window.location.reload()} className="font-bold underline">Reload Diagnosis Hub</button>
  </div>;

  return (
    <div data-page-main="" className="min-h-screen bg-[#F3F7F5] pb-24 text-slate-950 dark:bg-[#07100D] dark:text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="grid gap-6 border-b border-emerald-900/15 pb-8 lg:grid-cols-[1fr_340px]">
          <div><span className="inline-flex rounded-full border border-emerald-700/25 bg-emerald-600/10 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-300">Restricted clinical research mode</span><h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Diagnostic candidate &amp; outcome validation</h1><p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">Record findings, generate one research candidate, then continue ordinary independent care. The system does not prescribe tests or treatment. Only your later clinical review can confirm or reject the candidate.</p><Link href="/clinical-research/legal" className="mt-3 inline-flex text-sm font-bold text-emerald-800 underline dark:text-emerald-300">Legal, ethics &amp; research status</Link></div>
          <aside className="rounded-2xl border border-emerald-900/20 bg-white p-5 shadow-sm dark:bg-[#0D1915]"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">My outcome queue</p><div className="mt-4 grid grid-cols-2 gap-3"><div><strong className="block text-3xl">{pendingCases.length}</strong><span className="text-xs text-slate-500">Pending follow-up</span></div><div><strong className="block text-3xl">{resolvedCases.length}</strong><span className="text-xs text-slate-500">Reviewed outcomes</span></div></div><a href="#case-queue" className="mt-4 inline-block text-sm font-bold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-300">Review patient cards</a></aside>
        </header>

        {access.isAdmin && <AdminConditionDirectory />}

        <div role="note" className="mt-6 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>Continue independent care and address urgent findings before using the research matcher.</p>
        </div>

        <section aria-labelledby="case-start-heading" className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1915] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="case-start-heading" className="text-xl font-black">Start a patient case</h2>
            {access.isAdmin && <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Admin access verified</p>}
          </div>
          {caseStarted ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                {privateName && <p className="break-words font-bold">{privateName}</p>}
                <p className="text-sm text-slate-600 dark:text-slate-300">Coded reference {patientReference.trim()}</p>
              </div>
              <button type="button" disabled={isSaving} onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-bold dark:border-slate-700">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start a different case
              </button>
            </div>
          ) : (
            <form className="mt-4 space-y-4" onSubmit={(event) => {
              event.preventDefault();
              if (!canStart) return;
              setCaseStarted(true);
              setCaseMessage("");
            }}>
              <div className="grid max-w-4xl gap-4 md:grid-cols-2">
                {canEnterPrivateName && <div className="space-y-2">
                  <label htmlFor="private-patient-name" className="block text-sm font-bold">Patient name <span className="font-normal text-slate-600 dark:text-slate-300">(private)</span></label>
                  <input id="private-patient-name" value={patientName} onChange={(event) => setPatientName(event.target.value)} maxLength={100}
                    required autoComplete="off" spellCheck={false} aria-describedby="private-patient-name-help"
                    placeholder={access.isAdmin ? "Enter a synthetic patient name" : "Enter the patient’s name"}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base dark:border-slate-700 dark:bg-slate-950" />
                  <p id="private-patient-name-help" className="text-sm text-slate-600 dark:text-slate-300">Visible on your cards while this page is open. The name clears on refresh or when you leave the page.</p>
                </div>}
                <div className="space-y-2">
                  <label htmlFor="patient-reference" className="block text-sm font-bold">Coded patient reference</label>
                  <input id="patient-reference" value={patientReference} onChange={(event) => setPatientReference(event.target.value)} maxLength={40}
                    required autoComplete="off" spellCheck={false} aria-describedby="patient-reference-help" aria-invalid={referenceMatchesName || undefined}
                    placeholder="e.g. OPD-2026-014"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base dark:border-slate-700 dark:bg-slate-950" />
                  <p id="patient-reference-help" className={`text-sm ${referenceMatchesName ? "text-red-700 dark:text-red-300" : "text-slate-600 dark:text-slate-300"}`}>
                    {referenceMatchesName ? "Enter a separate study code for the research dashboard." : "Use a separate study code that starts with a letter and includes a number, or 2–4 uppercase initials."}
                  </p>
                </div>
              </div>
              <details className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100">
                <summary className="cursor-pointer font-bold">Research restrictions</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">{CLINICAL_RESEARCH_BOUNDARIES.map((item) => <li key={item}>{item}</li>)}</ul>
              </details>
              <label className="flex items-start gap-3 text-sm font-semibold">
                <input type="checkbox" checked={researchAttestation} onChange={(event) => setResearchAttestation(event.target.checked)} className="mt-1" />
                <span>I understand the research restrictions and will use an approved protocol or synthetic cases for testing.</span>
              </label>
              <button type="submit" disabled={!canStart}
                className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-black text-white disabled:opacity-50">Start case</button>
            </form>
          )}
        </section>

        {caseStarted && (
          <section aria-label="Urgent findings" className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100 sm:p-5">
            <details>
              <summary className="min-h-10 cursor-pointer py-2 font-bold">Check urgent findings</summary>
              <fieldset disabled={isSaving} className="mt-2 grid gap-2 md:grid-cols-2">
                <legend className="mb-3 text-sm">Select any findings already present. Follow the appropriate local clinical pathway.</legend>
                {CLINICAL_SAFETY_ALERTS.map((alert) => (
                  <label key={alert.id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-amber-200 p-3 dark:border-amber-900">
                    <input type="checkbox" className="mt-1 shrink-0" checked={safetyAlertIds.includes(alert.id)} onChange={(event) => {
                      setSafetyAlertIds((ids) => event.target.checked ? [...ids, alert.id] : ids.filter((id) => id !== alert.id));
                      setLookup(null);
                      setCaseMessage("");
                      setExpandedEvidence(false);
                    }} />
                    <span><strong className="block text-sm">{alert.title}</strong><span className="mt-1 block text-xs">{alert.description}</span></span>
                  </label>
                ))}
              </fieldset>
            </details>
            {safetyAlertIds.length > 0 && (
              <div role="alert" className="mt-3 rounded-lg border border-red-400 bg-red-50 p-3 text-sm font-bold text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100">
                Research matching and saving are paused. Follow the appropriate clinical escalation pathway.
              </div>
            )}
          </section>
        )}

        <section id="clinical-findings" aria-labelledby="findings-heading" className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1915] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><h2 id="findings-heading" className="flex items-center gap-2 text-xl font-black"><Filter className="h-4 w-4 text-emerald-700" aria-hidden="true" />Clinical findings</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Choose the body area and enter observed findings. The research match updates as you add them.</p>
            </div>
            {cluster && <button type="button" disabled={isSaving} onClick={() => selectCluster("")} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold dark:border-slate-700">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear findings
            </button>}
          </div>
          <fieldset disabled={!caseStarted || isSaving} className="min-w-0">
            <legend className="sr-only">Findings for the current case</legend>
            <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <section aria-label="Body area or system" className="min-w-0 rounded-2xl border border-emerald-900/15 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/15">
                <Select label="Body area" value={cluster} onChange={(value) => selectCluster(value as typeof cluster)} options={CLUSTERS.map((item) => ({ value: item.id, label: item.label }))} placeholder="Choose body area or system" />
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {CLUSTERS.map((item) => {
                    const active = cluster === item.id;
                    return <button key={item.id} type="button" aria-pressed={active} onClick={() => selectCluster(item.id)} className={`min-h-11 rounded-lg border px-2.5 py-2 text-left text-xs font-bold leading-snug transition sm:text-sm ${active ? "border-emerald-700 bg-emerald-700 text-white" : "border-emerald-900/15 bg-white text-slate-800 hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"}`}>{item.label}</button>;
                  })}
                </div>
              </section>
              <div className="min-w-0 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                {cluster && (
                  <div className="mb-4">
                    <label htmlFor="clinical-finding-search" className="block text-sm font-bold">Find a symptom or sign</label>
                    <div className="relative mt-2 flex items-center">
                      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
                      <input id="clinical-finding-search" type="search" value={optionSearch} onChange={(event) => setOptionSearch(event.target.value)}
                        placeholder="Search findings in this body area" className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-base dark:border-slate-700 dark:bg-slate-950" />
                      {optionSearch && <button type="button" aria-label="Clear finding search" onClick={() => setOptionSearch("")} className="absolute right-1 grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"><X className="h-4 w-4" aria-hidden="true" /></button>}
                    </div>
                  </div>
                )}
                <div className="grid items-end gap-4 sm:grid-cols-2">
                  <Select label="Main symptom" value="" onChange={(value) => value && toggle(value)} options={symptoms.filter((item) => matchesSearch(item) && !selectedFilters.includes(item.id)).map((item) => ({ value: item.id, label: item.label }))} placeholder="Add a symptom" disabled={!cluster}/>
                  <Select label="Relief, trigger or observed sign" value="" onChange={(value) => value && toggle(value)} options={signs.filter((item) => matchesSearch(item) && !selectedFilters.includes(item.id)).map((item) => ({ value: item.id, label: item.label }))} placeholder="Add a pattern or sign" disabled={!cluster}/>
                </div>
                {query && !available.some(matchesSearch) && <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">No findings match that search in this body area.</p>}
                {selectedFilters.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Selected findings">
                    {available.filter((item) => selectedFilters.includes(item.id)).map((item) => (
                      <button key={item.id} type="button" aria-label={`Remove ${item.label}`} onClick={() => toggle(item.id)}
                        className="inline-flex max-w-full items-center gap-2 rounded-full bg-emerald-700 px-3 py-2 text-left text-sm font-bold text-white">
                        {item.label}<X className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
                {selectedFilters.length >= 30 && <p className="mt-3 text-sm">Remove a finding before adding another. This assessment accepts up to 30 findings.</p>}
                <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm leading-relaxed text-slate-700 dark:bg-emerald-950/20 dark:text-slate-200">
                  <p role="status">
                    {candidate ? <a href="#research-result" className="font-bold text-emerald-800 underline dark:text-emerald-300">View research candidate · {candidate.name}</a> : engineMessage}
                  </p>
                  {currentLookup?.error && <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-2 font-bold underline">Retry matching</button>}
                </div>
                {cluster && <details className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <summary className="min-h-9 cursor-pointer py-2 text-sm font-bold">Browse findings</summary>
                  <div className="grid gap-x-4 xl:grid-cols-2">
                    <FindingGroup title="Symptoms" items={symptoms.filter(matchesSearch)} selected={selectedFilters} onToggle={toggle} />
                    <FindingGroup title="Relief, triggers & observed signs" items={signs.filter(matchesSearch)} selected={selectedFilters} onToggle={toggle} />
                  </div>
                </details>}
              </div>
            </div>
          </fieldset>
        </section>

        {candidate && candidateProfile && <section id="research-result" className="mt-8 grid scroll-mt-24 gap-6 lg:grid-cols-[1fr_380px]"><article className="rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-lg dark:bg-[#0D1915]"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">Research candidate</p><h2 className="mt-2 text-3xl font-black">{candidate.name}</h2><p className="mt-1 text-sm text-slate-500">{candidate.hindiName}</p></div><div className="rounded-2xl bg-emerald-700 p-4 text-center text-white"><strong className="block text-3xl">{candidate.fitScore}</strong><span className="text-xs">rule match / 100</span></div></div><p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-300">{candidateProfile.summary}</p><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">The score measures overlap with the programmed research rules.</p><h3 className="mt-5 text-sm font-black">Matched findings</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{candidate.rationale.map((item) => <li key={item} className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200">{item}</li>)}</ul>{candidate.unmatchedSelectedFilterIds.length > 0 && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Some selected findings were outside this pattern and still need independent review.</p>}{candidate.redFlags.length > 0 && <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-950 dark:border-red-900 dark:bg-red-950/20 dark:text-red-200"><strong>Safety check:</strong> {candidate.redFlags.join(" ")}</div>}<button type="button" onClick={() => setExpandedEvidence((value) => !value)} className="mt-5 flex w-full items-center justify-between rounded-xl border border-slate-300 px-4 py-3 text-left text-sm font-bold dark:border-slate-700">Evidence and engine record{expandedEvidence ? <ChevronUp className="h-4 w-4"/> : <ChevronDown className="h-4 w-4"/>}</button>{expandedEvidence && <div className="mt-3 space-y-3">{candidateProfile.references.map((reference) => <article key={reference.id} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800"><a href={reference.sourceUrl} target="_blank" rel="noreferrer" className="font-bold text-emerald-700 hover:underline dark:text-emerald-300">{reference.sourceTitle}</a><p className="mt-2 text-slate-600 dark:text-slate-300">{reference.finding}</p><p className="mt-2 text-xs text-slate-500">{reference.locator} · {reference.safetyNote}</p></article>)}<p className="text-xs text-slate-500">Engine version: {candidate.engineVersion}</p></div>}</article><aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0D1915]"><h2 className="flex items-center gap-2 text-lg font-black"><ClipboardCheck className="h-5 w-5 text-emerald-700"/>Create research patient card</h2>{privateName && <p className="mt-4 break-words text-xl font-black">{privateName}</p>}<p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Coded reference <strong>{patientReference.trim()}</strong></p><label className="mt-4 flex items-start gap-3 text-sm leading-relaxed"><input type="checkbox" checked={researchConsent} onChange={(event) => setResearchConsent(event.target.checked)} className="mt-1"/><span>I recorded the approved research consent/waiver process and will continue normal independent clinical care.</span></label><button type="button" disabled={!researchConsent || isSaving} onClick={() => void saveCase()} className="mt-5 w-full rounded-xl bg-slate-950 px-4 py-3 font-black text-white disabled:opacity-50 dark:bg-white dark:text-slate-950">{isSaving ? "Saving research card…" : "Add to pending confirmation queue"}</button>{caseMessage && <p role="status" className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">{caseMessage}</p>}</aside></section>}

        <section id="case-queue" className="mt-10 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2"><Clock3 className="h-5 w-5 text-amber-600" aria-hidden="true" /><h2 className="text-2xl font-black">Patient outcome cards</h2></div>
            {Object.keys(privateNames).length > 0 && <button type="button" onClick={clearPrivateNames} className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-bold dark:border-slate-700">Clear private names</button>}
          </div><p className="mt-2 text-sm text-slate-500">Tick only when your independent final diagnosis agrees with the system candidate. Cross when it does not, and record the corrected diagnosis and evidence basis.</p><div className="mt-5 grid gap-4 lg:grid-cols-2">{cases.map((item) => <article key={item.id} className={`rounded-2xl border bg-white p-5 dark:bg-[#0D1915] ${item.outcome === "confirmed" ? "border-emerald-500" : item.outcome === "rejected" ? "border-red-500" : "border-amber-300 dark:border-amber-900"}`}><div className="flex justify-between gap-3"><div className="min-w-0"><h3 className="break-words text-lg font-black">{privateNames[item.id] || item.patientReference}</h3><p className="mt-1 break-words text-xs font-bold text-slate-600 dark:text-slate-300">{item.caseCode}{privateNames[item.id] && <> · {item.patientReference}</>}</p><p className="mt-2 font-bold">{item.suggestedConditionName}</p><p className="text-xs text-slate-500">Pattern fit {item.fitScore}/100</p></div>{item.outcome === "confirmed" ? <CheckCircle2 className="h-7 w-7 text-emerald-600"/> : item.outcome === "rejected" ? <XCircle className="h-7 w-7 text-red-600"/> : <Clock3 className="h-7 w-7 text-amber-600"/>}</div>{item.outcome === "pending" && <>{resolvingCase === item.id ? <div className="mt-4 space-y-3"><input aria-label="Independent final diagnosis" value={outcomeDraft.finalDiagnosis} onChange={(event) => setOutcomeDraft((value) => ({ ...value, finalDiagnosis: event.target.value }))} placeholder="Your independent final diagnosis" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"/><select aria-label="Confirmation basis" value={outcomeDraft.confirmationBasis} onChange={(event) => setOutcomeDraft((value) => ({ ...value, confirmationBasis: event.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"><option value="test_results">Test results</option><option value="clinical_followup">Clinical follow-up</option><option value="specialist_review">Specialist review</option><option value="other">Other documented basis</option></select><textarea aria-label="Evidence used for confirmation" value={outcomeDraft.testsPerformed} onChange={(event) => setOutcomeDraft((value) => ({ ...value, testsPerformed: event.target.value }))} placeholder="Tests/findings used for confirmation; do not paste identifiers or full reports" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"/><div className="grid grid-cols-2 gap-2"><button onClick={() => void recordOutcome(item.id, "confirmed")} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 font-bold text-white"><CheckCircle2 className="h-4 w-4"/>Tick: agrees</button><button onClick={() => void recordOutcome(item.id, "rejected")} className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-3 py-2 font-bold text-white"><XCircle className="h-4 w-4"/>Cross: differs</button></div></div> : <button onClick={() => setResolvingCase(item.id)} className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold dark:border-slate-700">Record follow-up outcome</button>}</>}{item.outcome !== "pending" && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Final diagnosis: <strong>{item.finalDiagnosis}</strong>{item.testsPerformed ? ` · ${item.testsPerformed}` : ""}</p>}</article>)}</div>{queueError && <div role="status" className="mt-4 rounded-xl border border-amber-300 p-4 text-sm">{queueError} <button type="button" onClick={() => void loadCases()} className="font-bold underline">Retry case queue</button></div>}{!queueError && cases.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">No research cards yet.</p>}{caseMessage && !candidate && <p role="status" className="mt-4 text-sm text-emerald-700 dark:text-emerald-300">{caseMessage}</p>}</section>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options, placeholder, disabled = false }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; placeholder: string; disabled?: boolean }) {
  return <label className="text-sm font-bold">{label}<span className="relative mt-2 block"><select disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 py-3 pr-10 text-base disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"><option value="">{placeholder}</option>{options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/></span></label>;
}

function FindingGroup({ title, items, selected, onToggle }: { title: string; items: SymptomFilter[]; selected: string[]; onToggle: (id: string) => void }) {
  return <div className="mt-6"><h3 className="text-sm font-black">{title}</h3><div className="mt-3 flex flex-wrap gap-2">{items.map((item) => { const active = selected.includes(item.id); return <button key={item.id} type="button" aria-pressed={active} onClick={() => onToggle(item.id)} className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${active ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-slate-50 hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-950"}`}>{item.label}<span className={`ml-1 block text-xs ${active ? "text-emerald-100" : "text-slate-500"}`}>{item.hindi}</span></button>; })}</div>{items.length === 0 && <p className="mt-2 text-sm text-slate-500">No matching options. Clear the keyword search.</p>}</div>;
}

function AccessGate({ access }: { access: AccessState }) {
  const isPending = access.status === "pending";
  const isRejected = access.status === "rejected";
  const needsResearchAuthorization = access.status === "research_authorization_required" || access.status === "research_authorization_expired";
  return <div data-page-main="" className="flex min-h-[75vh] items-center justify-center bg-[#F3F7F5] px-4 py-12 dark:bg-[#07100D]"><section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#0D1915]"><Stethoscope className="mx-auto h-10 w-10 text-emerald-700"/><p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-emerald-700">Restricted clinical research workspace</p><h1 className="mt-3 text-3xl font-black">Verified professionals only</h1><p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate-600 dark:text-slate-300">{!access.authenticated ? "Sign in with a doctor or intern account and submit professional credentials." : isPending ? "Your professional credential application is pending manual verification against the official register." : isRejected ? "Your credential application was not approved. Review your account notification or contact support before resubmitting." : needsResearchAuthorization ? "Your credential may be verified, but access also requires a current ethics-approved protocol and named research-site authorization." : "This account does not have a verified doctor or supervised-intern credential application."}</p><div className="mt-6 flex flex-wrap justify-center gap-3">{!access.authenticated && <><Link href="/account/login?redirect=%2Fdiagnosis-hub" className="rounded-xl border border-slate-300 px-5 py-3 font-bold dark:border-slate-700">Log in</Link><Link href="/account/signup?audience=doctor&redirect=%2Fdiagnosis-hub" className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Apply as doctor</Link><Link href="/account/signup?audience=intern&redirect=%2Fdiagnosis-hub" className="rounded-xl bg-slate-950 px-5 py-3 font-bold text-white dark:bg-white dark:text-slate-950">Apply as intern</Link></>}<Link href="/clinical-research/legal" className="rounded-xl border border-emerald-700 px-5 py-3 font-bold text-emerald-800 dark:text-emerald-300">Read legal &amp; ethics status</Link></div><p className="mt-6 text-xs leading-relaxed text-slate-500">Research access does not authorize practice beyond the applicant’s existing professional registration. Interns must remain under their institution’s and supervisor’s authority.</p></section></div>;
}
