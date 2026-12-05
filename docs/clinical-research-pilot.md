# Diagnosis Hub clinical research pilot

Status: protocol draft — obtain ethics, legal, clinical-safety and regulatory review before enrolling patients or making diagnostic claims.

## Purpose

Evaluate whether a versioned, rules-based candidate generator can assist verified clinicians during routine OPDs without influencing or delaying ordinary care. The product output is a **research candidate**, not a confirmed diagnosis, prescription or investigation order.

## Intended users

- Independently registered doctors whose credentials are manually checked against an official registry.
- Registered/provisionally registered interns only under the named verified supervisor.
- Administrators may review credential evidence and coded study outcomes; they do not receive direct patient identifiers.

## Required workflow

1. The clinician obtains the consent required by the approved study protocol.
2. The clinician creates a coded patient reference. Names, phone numbers, addresses, full reports and other direct identifiers are prohibited.
3. The clinician records presenting symptoms, triggers/relievers and observed findings.
4. The server stores the selected findings, rules-engine version and a single research candidate. The fit score is a rules-match score, not probability or calibrated confidence.
5. The clinician continues normal history, examination, differential diagnosis, tests, referrals and treatment independently of the candidate.
6. After adequate evidence is available, the clinician marks the candidate confirmed or rejected and records the final diagnosis, confirmation basis, tests/follow-up evidence and resolution time.
7. A rejected candidate is retained as a valid research outcome. It must never be hidden, deleted to improve metrics, or changed after resolution without an audited correction workflow.

## Governance gates before a live patient pilot

- Name a clinical safety officer and principal investigator.
- Finalise the protocol, sites, inclusion/exclusion criteria and clinician training.
- Obtain institutional ethics committee approval and document informed-consent or approved waiver terms.
- Complete Indian medical-device-software classification and regulatory assessment under the Medical Device Rules, 2017 before claiming diagnosis or deploying outside an approved investigation.
- Complete DPDP/data-protection review, data-flow map, processor agreements, breach response, retention schedule and data-principal request process.
- Freeze a versioned condition set and engine for each analysis period.
- Define adverse-event, missed-red-flag and urgent-escalation reporting.
- Pre-register the statistical analysis plan and have sample size reviewed by a biostatistician.

## Study design

Use a prospective, multi-clinician observational pilot. The system must not recommend tests or treatment. Capture consecutive eligible visits to reduce selection bias. Keep candidate output separate from the clinician's unaided working diagnosis where the protocol requires it. A blinded independent adjudication panel should resolve ambiguous reference diagnoses and a prespecified sample of all outcomes.

Suggested phases:

1. Silent validation: collect inputs but hide the candidate until the visit is complete.
2. Usability pilot: show the candidate, measure workflow and human factors, but prohibit care decisions based on it.
3. Controlled clinical evaluation: proceed only after safety review, protocol amendment and any required regulatory permission.

## Primary and safety outcomes

- Top-1 agreement with the independently adjudicated reference diagnosis, with 95% confidence intervals.
- Per-condition sensitivity, specificity, positive predictive value and negative predictive value where the sample supports them.
- Coverage: proportion of encounters for which the engine emits a candidate.
- Rejection rate and error categories, including clinically important alternatives.
- Missed-red-flag rate, unsafe delay, inappropriate reassurance and adverse events.
- Time to complete, abandonment rate, clinician override rate and usability score.
- Performance by site, clinician type, age group, sex and other approved subgroups to detect inequity.

Do not publish a single overall “accuracy” without the denominator, condition prevalence, confidence interval, coverage, version and reference-standard method.

## Data-quality controls

- Server-side validation and credential/ownership checks for every clinical endpoint.
- Append-only audit record for credential decisions and case resolution.
- Unique coded case identifier and immutable engine version.
- Duplicate, missing-field, impossible-date and late-resolution checks.
- Prespecified handling of pending, lost-to-follow-up, uncertain and changed diagnoses.
- Periodic source-data verification performed under the approved protocol without copying direct identifiers into this platform.

## Stop rules

Pause enrolment for a security incident, unauthorised access, clinician credential concern, unapproved protocol deviation, repeated missed emergency red flags, evidence of care being based on the research output, or a safety threshold defined by the clinical safety officer.

## Monetisation boundary

Before validation and clearance, monetise only legitimate workflow services such as site administration, credential review, audit exports or pilot support—never a claim of confirmed diagnosis and never sale of patient data. After successful external validation and required approvals, candidate models include clinic subscriptions, multi-seat institutional plans, compliant integrations and quality dashboards. Pricing must not reward fewer tests, more diagnoses or suppression of rejected outcomes.

## Core references

- [CDSCO guidance on Medical Device Software under MDR 2017](https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf)
- [ICMR National Ethical Guidelines for Biomedical and Health Research](https://ethics.ncdirindia.org/asset/pdf/ICMR_National_Ethical_Guidelines.pdf)
- [Digital Personal Data Protection Act, 2023](https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf)
- [DECIDE-AI reporting guideline for early-stage clinical AI evaluation](https://www.nature.com/articles/s41591-022-01772-9)
- [NMC National Medical Register](https://nmr.nmc.org.in/)
- [NCISM National Register notifications](https://ncismindia.org/national-register-notifications.php)
