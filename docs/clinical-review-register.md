# Clinical review register

Production release must fail if an actionable health module is not present here
with `approved` status, reviewer identity, professional credential, review date,
evidence version, contraindications and escalation guidance.

| Module | Status | High-risk topics requiring review | Reviewer | Date |
| --- | --- | --- | --- | --- |
| Daily regimen | Suspended | Copper-water quantity, nasal oil for babies/all ages, smoke inhalation, disease prevention, migraine and blood-pressure effects | Not assigned | — |
| Diagnostics | Suspended | Diagnostic accuracy/superiority, symptom interpretation and referral thresholds | Not assigned | — |
| Gateway curriculum | Suspended | Treatment/diagnostic instruction and universal safety claims | Not assigned | — |

Approval requires a licensed clinician with relevant scope, recorded conflicts of
interest, source citations, modern evidence status, contraindications and a
next-review date. The code gate in `lib/clinical/review-status.ts` does not open
unless all reviewer fields are present.
