"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, RefreshCw, ShieldCheck, XCircle } from "lucide-react";

type Credential = {
  userId: string; displayName: string; email: string; status: string;
  applicantType: string; medicalSystem: string; qualification: string;
  registrationNumber: string; registeringCouncil: string; practiceState: string;
  institution: string; supervisorName?: string; supervisorRegistrationNumber?: string;
  submittedAt: string | null;
  researchAuthorization?: { status?: string; protocolReference?: string; researchSite?: string; validUntil?: string } | null;
};
type Case = {
  id: string; caseCode: string; patientReference: string; clinicianName: string;
  suggestedConditionName: string; fitScore: number; outcome: string;
  finalDiagnosis: string | null; testsPerformed: string | null; createdAt: string | null;
};

export default function ClinicalResearchAdminPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [status, setStatus] = useState("Loading research records…");
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [sources, setSources] = useState<Record<string, string>>({});
  const [protocols, setProtocols] = useState<Record<string, string>>({});
  const [ethicsApprovals, setEthicsApprovals] = useState<Record<string, string>>({});
  const [researchSites, setResearchSites] = useState<Record<string, string>>({});
  const [validUntil, setValidUntil] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setStatus("Loading research records…");
    const response = await fetch("/api/admin/clinical-research", { cache: "no-store", credentials: "same-origin" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to load records.");
    setCredentials(result.credentials);
    setCases(result.cases);
    setStatus("");
  }, []);

  useEffect(() => { void load().catch((error) => setStatus(error.message)); }, [load]);

  const decide = async (userId: string, decision: "verified" | "rejected") => {
    const response = await fetch("/api/admin/clinical-research", {
      method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        decision,
        reviewNote: reviewNotes[userId],
        registrySource: sources[userId],
        protocolReference: protocols[userId],
        ethicsApprovalReference: ethicsApprovals[userId],
        researchSite: researchSites[userId],
        validUntil: validUntil[userId],
      }),
    });
    const result = await response.json();
    if (!response.ok) return setStatus(result.error || "Review failed.");
    setStatus(`Credential ${decision}.`);
    await load();
  };

  const pendingCases = useMemo(() => cases.filter((item) => item.outcome === "pending"), [cases]);
  const resolvedCases = useMemo(() => cases.filter((item) => item.outcome !== "pending"), [cases]);

  return (
    <main data-page-main="" className="min-h-screen bg-[#050908] px-4 py-8 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-900/50 pb-6">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-500">ATREYA research control</p><h1 className="mt-2 text-3xl font-black">Clinical verification &amp; outcomes</h1><p className="mt-2 max-w-3xl text-sm text-zinc-400">Verify professional credentials against an official register and approve access only for a named site under a current ethics-approved protocol. Never approve from applicant text alone.</p></div>
          <div className="flex gap-2"><button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-lg border border-emerald-800 px-4 py-2 text-sm"><RefreshCw size={16} /> Refresh</button><Link href="/admin" className="rounded-lg border border-zinc-700 px-4 py-2 text-sm">Admin console</Link></div>
        </header>
        {status && <p role="status" className="rounded-lg border border-emerald-900 bg-emerald-950/30 p-3 text-sm text-emerald-300">{status}</p>}
        <section><h2 className="mb-4 flex items-center gap-2 text-xl font-bold"><ShieldCheck className="text-emerald-400" /> Credential applications</h2><div className="grid gap-4 lg:grid-cols-2">{credentials.map((item) => <article key={item.userId} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5"><div className="flex justify-between gap-3"><div><h3 className="font-bold">{item.displayName || item.email}</h3><p className="text-xs text-zinc-500">{item.applicantType} · {item.medicalSystem} · {item.status}</p></div><span className="rounded-full border border-zinc-700 px-3 py-1 text-xs">{item.registrationNumber}</span></div><dl className="mt-4 grid gap-2 text-sm text-zinc-300 sm:grid-cols-2"><div><dt className="text-xs text-zinc-500">Qualification</dt><dd>{item.qualification}</dd></div><div><dt className="text-xs text-zinc-500">Council</dt><dd>{item.registeringCouncil}</dd></div><div><dt className="text-xs text-zinc-500">State</dt><dd>{item.practiceState}</dd></div><div><dt className="text-xs text-zinc-500">Institution</dt><dd>{item.institution}</dd></div>{item.supervisorName && <div><dt className="text-xs text-zinc-500">Supervisor</dt><dd>{item.supervisorName} · {item.supervisorRegistrationNumber}</dd></div>}{item.researchAuthorization && <div><dt className="text-xs text-zinc-500">Research authorization</dt><dd>{item.researchAuthorization.status} · {item.researchAuthorization.protocolReference || "no protocol"} · through {item.researchAuthorization.validUntil || "not set"}</dd></div>}</dl>{(item.status === "pending" || item.status === "verified") && <div className="mt-5 space-y-3"><input value={sources[item.userId] || ""} onChange={(event) => setSources((value) => ({ ...value, [item.userId]: event.target.value }))} placeholder="Official registry record URL" className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm"/><div className="grid gap-3 sm:grid-cols-2"><input value={protocols[item.userId] || ""} onChange={(event) => setProtocols((value) => ({ ...value, [item.userId]: event.target.value }))} placeholder="Protocol reference" className="rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm"/><input value={ethicsApprovals[item.userId] || ""} onChange={(event) => setEthicsApprovals((value) => ({ ...value, [item.userId]: event.target.value }))} placeholder="Ethics approval reference" className="rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm"/><input value={researchSites[item.userId] || ""} onChange={(event) => setResearchSites((value) => ({ ...value, [item.userId]: event.target.value }))} placeholder="Approved research site" className="rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm"/><label className="text-xs text-zinc-400">Authorization valid until<input type="date" value={validUntil[item.userId] || ""} onChange={(event) => setValidUntil((value) => ({ ...value, [item.userId]: event.target.value }))} className="mt-1 w-full rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm text-zinc-100"/></label></div><textarea value={reviewNotes[item.userId] || ""} onChange={(event) => setReviewNotes((value) => ({ ...value, [item.userId]: event.target.value }))} placeholder="Credential and research authorization note" className="w-full rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm"/><div className="flex gap-2"><button onClick={() => void decide(item.userId, "verified")} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold"><CheckCircle2 size={16}/>{item.status === "verified" ? "Renew authorization" : "Verify & authorize"}</button>{item.status === "pending" && <button onClick={() => void decide(item.userId, "rejected")} className="inline-flex items-center gap-2 rounded-lg border border-red-800 px-4 py-2 text-sm text-red-300"><XCircle size={16}/>Reject</button>}</div></div>}</article>)}</div></section>
        <section><h2 className="mb-4 flex items-center gap-2 text-xl font-bold"><Clock3 className="text-amber-400" /> Pending outcome confirmation ({pendingCases.length})</h2><CaseTable cases={pendingCases}/></section>
        <section><h2 className="mb-4 text-xl font-bold">Resolved research cases ({resolvedCases.length})</h2><CaseTable cases={resolvedCases}/></section>
      </div>
    </main>
  );
}

function CaseTable({ cases }: { cases: Case[] }) {
  return <div className="overflow-x-auto rounded-2xl border border-zinc-800"><table className="min-w-full divide-y divide-zinc-800 text-left text-sm"><thead className="bg-zinc-950 text-xs uppercase text-zinc-500"><tr><th className="p-3">Case</th><th className="p-3">Clinician</th><th className="p-3">Engine candidate</th><th className="p-3">Outcome</th><th className="p-3">Evidence / final diagnosis</th></tr></thead><tbody className="divide-y divide-zinc-900">{cases.map((item) => <tr key={item.id}><td className="p-3"><strong>{item.caseCode}</strong><br/><span className="text-xs text-zinc-500">{item.patientReference}</span></td><td className="p-3">{item.clinicianName}</td><td className="p-3">{item.suggestedConditionName}<br/><span className="text-xs text-zinc-500">pattern fit {item.fitScore}/100</span></td><td className="p-3">{item.outcome}</td><td className="max-w-md p-3 text-xs text-zinc-400">{item.finalDiagnosis || "Awaiting independent follow-up"}{item.testsPerformed ? ` · ${item.testsPerformed}` : ""}</td></tr>)}</tbody></table>{cases.length === 0 && <p className="p-6 text-center text-sm text-zinc-500">No records in this group.</p>}</div>;
}
