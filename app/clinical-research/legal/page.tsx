import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, CheckCircle2, Scale, ShieldCheck } from "lucide-react";
import { CLINICAL_LEGAL_NOTICE_VERSION } from "../../../lib/clinical/legal";

export const metadata: Metadata = {
  title: "Clinical Research Legal & Ethics Status | ATREYA Med",
  description: "Current legal, ethical and regulatory status of the ATREYA Med Diagnosis Hub research pilot.",
  alternates: { canonical: "/clinical-research/legal" },
};

const sources = [
  ["CDSCO Medical Device Software guidance (2026)", "https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf"],
  ["Medical Devices Rules, 2017", "https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2022/m_device/MDR_G.S.R.%2078%28E%29%20dt_31.01.2017_Medical%20Devices%20Rules%2C%202017.pdf"],
  ["ICMR National Ethical Guidelines", "https://ethics.ncdirindia.org/asset/pdf/ICMR_National_Ethical_Guidelines.pdf"],
  ["Digital Personal Data Protection Rules, 2025", "https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025%3B"],
  ["NMC Telemedicine Practice Guidelines", "https://www.nmc.org.in/ActivitiWebClient/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FGazette%2FEthics-12.05.2020.pdf"],
  ["NCISM Ethics and Registration Regulations, 2022", "https://ncismindia.org/Ethics%20and%20Registration%20regulation%202022.pdf"],
] as const;

export default function ClinicalResearchLegalPage() {
  return (
    <div data-page-main="" className="min-h-screen bg-[#F3F7F5] px-4 py-10 text-slate-950 dark:bg-[#07100D] dark:text-slate-100 sm:px-6">
      <article className="mx-auto max-w-4xl space-y-6">
        <Link href="/diagnosis-hub" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
          <ArrowLeft size={16} /> Diagnosis Hub
        </Link>
        <header className="rounded-3xl border border-emerald-900/20 bg-white p-6 shadow-sm dark:border-emerald-900 dark:bg-[#0D1915] sm:p-9">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">Clinical research governance</p>
          <h1 className="mt-3 text-3xl font-black sm:text-5xl">Legal, ethics &amp; regulatory status</h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">
            ATREYA Med&apos;s Diagnosis Hub is an investigational clinical decision-support workflow. It is not presently represented as a CDSCO-cleared medical device, an autonomous diagnostic service, or a substitute for a registered practitioner.
          </p>
          <p className="mt-3 text-xs text-slate-500">Notice version: {CLINICAL_LEGAL_NOTICE_VERSION}</p>
        </header>

        <section className="rounded-3xl border-2 border-amber-400 bg-amber-50 p-6 dark:border-amber-800 dark:bg-amber-950/20">
          <h2 className="flex items-center gap-2 text-xl font-black"><AlertTriangle size={22} /> No open clinical deployment yet</h2>
          <p className="mt-3 leading-relaxed">
            Credential verification alone does not activate access. A clinician must also be attached to a named site under a current ethics-approved protocol. If CDSCO treats the study as a clinical investigation of an investigational medical device, prior Central Licensing Authority permission is required before enrolling participants. Obtain advice from qualified Indian regulatory and legal counsel for the final classification and application route.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Card icon={<ShieldCheck />} title="Access and professional scope">
            Doctors are manually checked against the applicable official register. Interns require provisional registration, a named supervisor and supervised access only. Platform access never expands a person&apos;s lawful scope of practice.
          </Card>
          <Card icon={<Scale />} title="Independent clinical judgment">
            The engine produces one research candidate and a rules-match score, not diagnostic probability. The clinician must independently examine, investigate, diagnose, treat, refer and escalate emergencies.
          </Card>
          <Card icon={<CheckCircle2 />} title="Research consent and ethics">
            Each site must use its approved protocol, participant information and consent or documented ethics-approved waiver. Participation, withdrawal, adverse events, deviations and amendments must follow the ethics approval and applicable rules.
          </Card>
          <Card icon={<ShieldCheck />} title="Patient data and confidentiality">
            The doctor&apos;s private name field is held in the open page and clears on refresh or exit. Research records use a coded patient reference. Keep names, contact details, full reports and other direct identifiers out of submitted fields. Use data only for the stated study, restrict access, maintain audit/security controls, define retention and support applicable data-principal rights and breach response.
          </Card>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1915] sm:p-8">
          <h2 className="text-2xl font-black">Before the first live patient</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-slate-700 dark:text-slate-300">
            <li>Appoint a sponsor, principal investigator, clinical safety lead and data-protection owner.</li>
            <li>Obtain written regulatory classification advice and any CDSCO permission/licence required under MDR 2017.</li>
            <li>Obtain ethics committee approval for the protocol, consent materials, sites, investigators, data fields and statistical plan.</li>
            <li>Complete agreements with each site and investigator, insurance/compensation assessment, adverse-event reporting and stop rules.</li>
            <li>Complete DPDP notices, consent/legal-basis mapping, processor contracts, security controls, retention/deletion schedule and incident response.</li>
            <li>Freeze and validate a versioned engine; train clinicians; prohibit marketing claims such as “confirmed diagnosis” until supported and lawfully authorised.</li>
          </ol>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1915] sm:p-8">
          <h2 className="text-2xl font-black">Official references</h2>
          <ul className="mt-4 space-y-3">
            {sources.map(([label, href]) => (
              <li key={href}><a href={href} target="_blank" rel="noreferrer" className="font-bold text-emerald-800 underline dark:text-emerald-300">{label}</a></li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            This page is a product-status disclosure and implementation checklist, not legal advice. Requirements can depend on intended use, risk classification, study design, state law, professional system and participating institution.
          </p>
        </section>
      </article>
    </div>
  );
}

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1915]">
      <div className="text-emerald-700 dark:text-emerald-300">{icon}</div>
      <h2 className="mt-3 text-lg font-black">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</p>
    </section>
  );
}
