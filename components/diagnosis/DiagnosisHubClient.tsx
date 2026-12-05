"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2, ChevronDown, ChevronUp, ClipboardCheck, Clock3,
  Filter, RotateCcw, Search, ShieldAlert, Stethoscope, X, XCircle,
} from "lucide-react";
import type { SystemClusterId } from "../../data/diagnosisDatabase";
import type { PublicDiseaseProfile } from "../../data/diagnosis/publicDatabase";
import { CLINICAL_SAFETY_ALERTS } from "../../data/diagnosis/clinicalSafety";
import { CLINICAL_LEGAL_NOTICE_VERSION, CLINICAL_RESEARCH_BOUNDARIES } from "../../lib/clinical/legal";

type PublicFilter = {
  id: string; label: string; hindi: string; cluster: SystemClusterId;
  category: "symptom" | "upashaya" | "pariksha";
};
type PublicReference = {
  id: string; sourceTitle: string; sourceUrl: string; locator: string;
  finding: string; safetyNote: string;
};
type Candidate = {
  id: string; name: string; hindiName: string; fitScore: number;
  matchedFilterIds: string[]; rationale: string[]; redFlags: string[];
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
  accessMode?: string; displayName?: string | null; error?: string;
};

interface Props {
  evidenceConditions: PublicDiseaseProfile[];
  filters: PublicFilter[];
  references?: Record<string, PublicReference[]>;
}

const CLUSTERS: { id: Exclude<SystemClusterId, "all">; label: string }[] = [
  { id: "joints", label: "Joints, spine & nerves" },
  { id: "gi", label: "Stomach, digestion & bowel" },
  { id: "fever", label: "Fever & systemic illness" },
  { id: "respiratory", label: "Breathing & chest" },
  { id: "head", label: "Headache & neurology" },
  { id: "skin", label: "Skin & nails" },
  { id: "urinary", label: "Urinary system" },
  { id: "cardiometabolic", label: "Heart & metabolic" },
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

export default function DiagnosisHubClient({ evidenceConditions, filters, references = {} }: Props) {
  const [access, setAccess] = useState<AccessState | null>(null);
  const [cases, setCases] = useState<ResearchCase[]>([]);
  const [cluster, setCluster] = useState<Exclude<SystemClusterId, "all"> | "">("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [optionSearch, setOptionSearch] = useState("");
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [engineMessage, setEngineMessage] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [patientReference, setPatientReference] = useState("");
  const [researchConsent, setResearchConsent] = useState(false);
  const [caseMessage, setCaseMessage] = useState("");
  const [expandedEvidence, setExpandedEvidence] = useState(false);
  const [resolvingCase, setResolvingCase] = useState<string | null>(null);
  const [outcomeDraft, setOutcomeDraft] = useState({ finalDiagnosis: "", testsPerformed: "", confirmationBasis: "test_results" });
  const [researchAttestation, setResearchAttestation] = useState(false);

  const loadCases = useCallback(async () => {
    const result = await requestJson<{ cases: ResearchCase[] }>("/api/clinical/cases");
    setCases(result.cases);
  }, []);

  useEffect(() => {
    requestJson<AccessState>("/api/clinical/access")
      .then(async (result) => {
        setAccess(result);
        if (result.status === "verified") await loadCases();
      })
      .catch((error) => setAccess({ authenticated: false, status: "error", error: error.message }));
  }, [loadCases]);

  const available = useMemo(() => {
    if (!cluster) return [];
    const query = optionSearch.trim().toLowerCase();
    return filters.filter((filter) =>
      (filter.cluster === cluster || filter.cluster === "all") &&
      (!query || `${filter.label} ${filter.hindi}`.toLowerCase().includes(query))
    );
  }, [cluster, filters, optionSearch]);
  const symptoms = available.filter((item) => item.category === "symptom");
  const signs = available.filter((item) => item.category !== "symptom");
  const candidateProfile = evidenceConditions.find((item) => item.id === candidate?.id);
  const pendingCases = cases.filter((item) => item.outcome === "pending");
  const resolvedCases = cases.filter((item) => item.outcome !== "pending");

  const toggle = (id: string) => {
    setSelectedFilters((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
    setCandidate(null); setEngineMessage(""); setCaseMessage("");
  };
  const selectCluster = (value: Exclude<SystemClusterId, "all"> | "") => {
    setCluster(value);
    setSelectedFilters([]);
    setOptionSearch("");
    setCandidate(null);
    setEngineMessage("");
    setCaseMessage("");
  };
  const reset = () => {
    setCluster(""); setSelectedFilters([]); setOptionSearch(""); setCandidate(null);
    setEngineMessage(""); setCaseMessage(""); setExpandedEvidence(false);
  };

  const runEngine = async () => {
    if (!cluster) return setEngineMessage("Choose a body area first.");
    setIsRunning(true); setCandidate(null); setEngineMessage(""); setCaseMessage("");
    try {
      const result = await requestJson<{ candidate: Candidate | null; insufficientReason: string | null }>(
        "/api/clinical/diagnose",
        { method: "POST", body: JSON.stringify({ cluster, selectedFilterIds: selectedFilters, researchAttestation, legalNoticeVersion: CLINICAL_LEGAL_NOTICE_VERSION }) }
      );
      setCandidate(result.candidate);
      setEngineMessage(result.insufficientReason || "");
    } catch (error) {
      setEngineMessage(error instanceof Error ? error.message : "Unable to run the research engine.");
    } finally { setIsRunning(false); }
  };

  const saveCase = async () => {
    if (!candidate || !cluster) return;
    setCaseMessage("");
    try {
      const result = await requestJson<{ case: ResearchCase }>("/api/clinical/cases", {
        method: "POST",
        body: JSON.stringify({
          cluster, selectedFilterIds: selectedFilters, candidateId: candidate.id,
          patientReference, researchConsent,
          researchAttestation, legalNoticeVersion: CLINICAL_LEGAL_NOTICE_VERSION,
        }),
      });
      setCases((items) => [result.case, ...items]);
      setCaseMessage(`Saved ${result.case.caseCode} to the pending confirmation queue.`);
      setPatientReference(""); setResearchConsent(false);
    } catch (error) { setCaseMessage(error instanceof Error ? error.message : "Unable to save case."); }
  };

  const recordOutcome = async (caseId: string, outcome: "confirmed" | "rejected") => {
    setCaseMessage("");
    try {
      await requestJson("/api/clinical/cases", {
        method: "PATCH",
        body: JSON.stringify({ caseId, outcome, ...outcomeDraft }),
      });
      setResolvingCase(null);
      setOutcomeDraft({ finalDiagnosis: "", testsPerformed: "", confirmationBasis: "test_results" });
      setCaseMessage(outcome === "confirmed" ? "Clinician-confirmed outcome recorded." : "Rejected candidate and corrected diagnosis recorded.");
      await loadCases();
    } catch (error) { setCaseMessage(error instanceof Error ? error.message : "Unable to save outcome."); }
  };

  if (!access) return <div data-page-main="" className="flex min-h-[60vh] items-center justify-center bg-[#F6F8F7] text-sm text-slate-600 dark:bg-[#07100D] dark:text-slate-300">Checking verified clinical access…</div>;
  if (access.status !== "verified") return <AccessGate access={access} />;

  return (
    <div data-page-main="" className="min-h-screen bg-[#F3F7F5] pb-24 text-slate-950 dark:bg-[#07100D] dark:text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="grid gap-6 border-b border-emerald-900/15 pb-8 lg:grid-cols-[1fr_340px]">
          <div><span className="inline-flex rounded-full border border-emerald-700/25 bg-emerald-600/10 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-300">Restricted clinical research mode</span><h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Diagnostic candidate &amp; outcome validation</h1><p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">Record findings, generate one research candidate, then continue ordinary independent care. The system does not prescribe tests or treatment. Only your later clinical review can confirm or reject the candidate.</p><Link href="/clinical-research/legal" className="mt-3 inline-flex text-sm font-bold text-emerald-800 underline dark:text-emerald-300">Legal, ethics &amp; research status</Link></div>
          <aside className="rounded-2xl border border-emerald-900/20 bg-white p-5 shadow-sm dark:bg-[#0D1915]"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">My outcome queue</p><div className="mt-4 grid grid-cols-2 gap-3"><div><strong className="block text-3xl">{pendingCases.length}</strong><span className="text-xs text-slate-500">Pending follow-up</span></div><div><strong className="block text-3xl">{resolvedCases.length}</strong><span className="text-xs text-slate-500">Reviewed outcomes</span></div></div><a href="#case-queue" className="mt-4 inline-block text-sm font-bold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-300">Review patient cards</a></aside>
        </header>

        <section role="note" className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-200"><div className="flex gap-3"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0"/><div><strong>Research safeguard:</strong> Do not change normal clinical decisions because of this output. Escalate emergency features immediately. <details className="mt-2"><summary className="cursor-pointer font-bold">Critical warning signs</summary><ul className="mt-2 space-y-1">{CLINICAL_SAFETY_ALERTS.map((alert) => <li key={alert.id}>{alert.title}: {alert.description}</li>)}</ul></details></div></div></section>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0D1915] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="flex items-center gap-2 text-sm font-black"><Filter className="h-4 w-4 text-emerald-700"/>Clinical findings</p><p className="mt-1 text-sm text-slate-500">Options change with the selected body area. Use the dropdowns or the independent finding buttons.</p></div><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold dark:border-slate-700"><RotateCcw className="h-4 w-4"/>Reset</button></div>
          <fieldset className="mt-6 rounded-2xl border border-emerald-900/15 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/15">
            <legend className="px-2 text-sm font-black text-emerald-950 dark:text-emerald-100">Choose body area or system</legend>
            <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Body areas remain available as their own list. Selecting one changes the symptom and observed-sign choices below.</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {CLUSTERS.map((item) => {
                const active = cluster === item.id;
                return <button key={item.id} type="button" aria-pressed={active} onClick={() => selectCluster(item.id)} className={`rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${active ? "border-emerald-700 bg-emerald-700 text-white shadow-sm" : "border-emerald-900/15 bg-white text-slate-800 hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"}`}>{item.label}</button>;
              })}
            </div>
          </fieldset>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Select label="Body area" value={cluster} onChange={(value) => selectCluster(value as typeof cluster)} options={CLUSTERS.map((item) => ({ value: item.id, label: item.label }))} placeholder="Choose body area" />
            <Select label="Main symptom" value="" onChange={(value) => value && toggle(value)} options={symptoms.filter((item) => !selectedFilters.includes(item.id)).map((item) => ({ value: item.id, label: item.label }))} placeholder="Add a symptom" disabled={!cluster}/>
            <Select label="Relief, trigger or observed sign" value="" onChange={(value) => value && toggle(value)} options={signs.filter((item) => !selectedFilters.includes(item.id)).map((item) => ({ value: item.id, label: item.label }))} placeholder="Add a pattern or sign" disabled={!cluster}/>
          </div>
          {cluster && <><label className="mt-5 block max-w-xl text-sm font-bold">Find a symptom or sign<span className="relative mt-2 flex items-center"><Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"/><input type="search" value={optionSearch} onChange={(event) => setOptionSearch(event.target.value)} placeholder="Search within this body area" className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-3 text-base dark:border-slate-700 dark:bg-slate-950"/></span></label><FindingGroup title="Symptoms" items={symptoms} selected={selectedFilters} onToggle={toggle}/><FindingGroup title="Relief, triggers & observed signs" items={signs} selected={selectedFilters} onToggle={toggle}/></>}
          {selectedFilters.length > 0 && <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-5 dark:border-slate-800">{selectedFilters.map((id) => { const item = filters.find((filter) => filter.id === id); return item ? <button key={id} onClick={() => toggle(id)} className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-3 py-2 text-sm font-bold text-white">{item.label}<X className="h-4 w-4"/></button> : null; })}</div>}
          <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-100"><ul className="list-disc space-y-1 pl-5">{CLINICAL_RESEARCH_BOUNDARIES.map((item) => <li key={item}>{item}</li>)}</ul><label className="mt-3 flex items-start gap-3 font-semibold"><input type="checkbox" checked={researchAttestation} onChange={(event) => setResearchAttestation(event.target.checked)} className="mt-1"/><span>I understand these restrictions and am working under the approved protocol shown in my access authorization.</span></label></div><div className="mt-6 flex flex-wrap items-center gap-4"><button type="button" disabled={isRunning || !cluster || !researchAttestation} onClick={() => void runEngine()} className="rounded-xl bg-emerald-700 px-6 py-3 text-base font-black text-white disabled:cursor-not-allowed disabled:opacity-50">{isRunning ? "Running pattern engine…" : "Generate diagnostic candidate"}</button><p className="max-w-xl text-xs leading-relaxed text-slate-500">Pattern fit is not diagnostic probability. The engine records its version, matched findings and later clinician outcome for validation.</p></div>
          {engineMessage && <p role="status" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-200">{engineMessage}</p>}
        </section>

        {candidate && candidateProfile && <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]"><article className="rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-lg dark:bg-[#0D1915]"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">Research candidate</p><h2 className="mt-2 text-3xl font-black">{candidate.name}</h2><p className="mt-1 text-sm text-slate-500">{candidate.hindiName}</p></div><div className="rounded-2xl bg-emerald-700 p-4 text-center text-white"><strong className="block text-3xl">{candidate.fitScore}</strong><span className="text-xs">pattern fit / 100</span></div></div><p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-300">{candidateProfile.summary}</p><h3 className="mt-5 text-sm font-black">Matched findings</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{candidate.rationale.map((item) => <li key={item} className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200">{item}</li>)}</ul>{candidate.redFlags.length > 0 && <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-950 dark:border-red-900 dark:bg-red-950/20 dark:text-red-200"><strong>Safety check:</strong> {candidate.redFlags.join(" ")}</div>}<button type="button" onClick={() => setExpandedEvidence((value) => !value)} className="mt-5 flex w-full items-center justify-between rounded-xl border border-slate-300 px-4 py-3 text-left text-sm font-bold dark:border-slate-700">Evidence and engine record{expandedEvidence ? <ChevronUp className="h-4 w-4"/> : <ChevronDown className="h-4 w-4"/>}</button>{expandedEvidence && <div className="mt-3 space-y-3">{(references[candidate.id] || []).map((reference) => <article key={reference.id} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800"><a href={reference.sourceUrl} target="_blank" rel="noreferrer" className="font-bold text-emerald-700 hover:underline dark:text-emerald-300">{reference.sourceTitle}</a><p className="mt-2 text-slate-600 dark:text-slate-300">{reference.finding}</p><p className="mt-2 text-xs text-slate-500">{reference.locator} · {reference.safetyNote}</p></article>)}<p className="text-xs text-slate-500">Engine version: {candidate.engineVersion}</p></div>}</article><aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0D1915]"><h2 className="flex items-center gap-2 text-lg font-black"><ClipboardCheck className="h-5 w-5 text-emerald-700"/>Create research patient card</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">Use a study code or initials only. Do not enter the patient’s full name, phone number, address, report image or other direct identifier.</p><label className="mt-5 block text-sm font-bold">Coded patient reference<input value={patientReference} onChange={(event) => setPatientReference(event.target.value)} maxLength={40} placeholder="e.g. OPD-2026-014 or initials" className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-base dark:border-slate-700 dark:bg-slate-950"/></label><label className="mt-4 flex items-start gap-3 text-sm leading-relaxed"><input type="checkbox" checked={researchConsent} onChange={(event) => setResearchConsent(event.target.checked)} className="mt-1"/><span>I recorded the approved research consent/waiver process and will continue normal independent clinical care.</span></label><button type="button" onClick={() => void saveCase()} className="mt-5 w-full rounded-xl bg-slate-950 px-4 py-3 font-black text-white dark:bg-white dark:text-slate-950">Add to pending confirmation queue</button>{caseMessage && <p role="status" className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">{caseMessage}</p>}</aside></section>}

        <section id="case-queue" className="mt-10"><div className="flex items-center gap-2"><Clock3 className="h-5 w-5 text-amber-600"/><h2 className="text-2xl font-black">Patient outcome cards</h2></div><p className="mt-2 text-sm text-slate-500">Tick only when your independent final diagnosis agrees with the system candidate. Cross when it does not, and record the corrected diagnosis and evidence basis.</p><div className="mt-5 grid gap-4 lg:grid-cols-2">{cases.map((item) => <article key={item.id} className={`rounded-2xl border bg-white p-5 dark:bg-[#0D1915] ${item.outcome === "confirmed" ? "border-emerald-500" : item.outcome === "rejected" ? "border-red-500" : "border-amber-300 dark:border-amber-900"}`}><div className="flex justify-between gap-3"><div><p className="text-xs font-bold text-slate-500">{item.caseCode} · {item.patientReference}</p><h3 className="mt-1 text-lg font-black">{item.suggestedConditionName}</h3><p className="text-xs text-slate-500">Pattern fit {item.fitScore}/100</p></div>{item.outcome === "confirmed" ? <CheckCircle2 className="h-7 w-7 text-emerald-600"/> : item.outcome === "rejected" ? <XCircle className="h-7 w-7 text-red-600"/> : <Clock3 className="h-7 w-7 text-amber-600"/>}</div>{item.outcome === "pending" && <>{resolvingCase === item.id ? <div className="mt-4 space-y-3"><input value={outcomeDraft.finalDiagnosis} onChange={(event) => setOutcomeDraft((value) => ({ ...value, finalDiagnosis: event.target.value }))} placeholder="Your independent final diagnosis" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"/><select value={outcomeDraft.confirmationBasis} onChange={(event) => setOutcomeDraft((value) => ({ ...value, confirmationBasis: event.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"><option value="test_results">Test results</option><option value="clinical_followup">Clinical follow-up</option><option value="specialist_review">Specialist review</option><option value="other">Other documented basis</option></select><textarea value={outcomeDraft.testsPerformed} onChange={(event) => setOutcomeDraft((value) => ({ ...value, testsPerformed: event.target.value }))} placeholder="Tests/findings used for confirmation; do not paste identifiers or full reports" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"/><div className="grid grid-cols-2 gap-2"><button onClick={() => void recordOutcome(item.id, "confirmed")} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 font-bold text-white"><CheckCircle2 className="h-4 w-4"/>Tick: agrees</button><button onClick={() => void recordOutcome(item.id, "rejected")} className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-3 py-2 font-bold text-white"><XCircle className="h-4 w-4"/>Cross: differs</button></div></div> : <button onClick={() => setResolvingCase(item.id)} className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold dark:border-slate-700">Record follow-up outcome</button>}</>}{item.outcome !== "pending" && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Final diagnosis: <strong>{item.finalDiagnosis}</strong>{item.testsPerformed ? ` · ${item.testsPerformed}` : ""}</p>}</article>)}</div>{cases.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">No research cards yet.</p>}{caseMessage && !candidate && <p role="status" className="mt-4 text-sm text-emerald-700 dark:text-emerald-300">{caseMessage}</p>}</section>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options, placeholder, disabled = false }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; placeholder: string; disabled?: boolean }) {
  return <label className="text-sm font-bold">{label}<span className="relative mt-2 block"><select disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 py-3 pr-10 text-base disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"><option value="">{placeholder}</option>{options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/></span></label>;
}

function FindingGroup({ title, items, selected, onToggle }: { title: string; items: PublicFilter[]; selected: string[]; onToggle: (id: string) => void }) {
  return <div className="mt-6"><h3 className="text-sm font-black">{title}</h3><div className="mt-3 flex flex-wrap gap-2">{items.map((item) => { const active = selected.includes(item.id); return <button key={item.id} type="button" aria-pressed={active} onClick={() => onToggle(item.id)} className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${active ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-slate-50 hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-950"}`}>{item.label}<span className={`ml-1 block text-xs ${active ? "text-emerald-100" : "text-slate-500"}`}>{item.hindi}</span></button>; })}</div>{items.length === 0 && <p className="mt-2 text-sm text-slate-500">No matching options. Clear the keyword search.</p>}</div>;
}

function AccessGate({ access }: { access: AccessState }) {
  const isPending = access.status === "pending";
  const isRejected = access.status === "rejected";
  const needsResearchAuthorization = access.status === "research_authorization_required" || access.status === "research_authorization_expired";
  return <div data-page-main="" className="flex min-h-[75vh] items-center justify-center bg-[#F3F7F5] px-4 py-12 dark:bg-[#07100D]"><section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#0D1915]"><Stethoscope className="mx-auto h-10 w-10 text-emerald-700"/><p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-emerald-700">Restricted clinical research workspace</p><h1 className="mt-3 text-3xl font-black">Verified professionals only</h1><p className="mx-auto mt-4 max-w-xl leading-relaxed text-slate-600 dark:text-slate-300">{!access.authenticated ? "Sign in with a doctor or intern account and submit professional credentials." : isPending ? "Your professional credential application is pending manual verification against the official register." : isRejected ? "Your credential application was not approved. Review your account notification or contact support before resubmitting." : needsResearchAuthorization ? "Your credential may be verified, but access also requires a current ethics-approved protocol and named research-site authorization." : "This account does not have a verified doctor or supervised-intern credential application."}</p><div className="mt-6 flex flex-wrap justify-center gap-3">{!access.authenticated && <><Link href="/account/login?redirect=%2Fdiagnosis-hub" className="rounded-xl border border-slate-300 px-5 py-3 font-bold dark:border-slate-700">Log in</Link><Link href="/account/signup?audience=doctor&redirect=%2Fdiagnosis-hub" className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Apply as doctor</Link><Link href="/account/signup?audience=intern&redirect=%2Fdiagnosis-hub" className="rounded-xl bg-slate-950 px-5 py-3 font-bold text-white dark:bg-white dark:text-slate-950">Apply as intern</Link></>}<Link href="/clinical-research/legal" className="rounded-xl border border-emerald-700 px-5 py-3 font-bold text-emerald-800 dark:text-emerald-300">Read legal &amp; ethics status</Link></div><p className="mt-6 text-xs leading-relaxed text-slate-500">Research access does not authorize practice beyond the applicant’s existing professional registration. Interns must remain under their institution’s and supervisor’s authority.</p></section></div>;
}
