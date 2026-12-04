# Production readiness implementation evidence

**Project:** ATREYA Med / Career-gps2.0
**Evidence date:** 3 December 2026
**Decision:** **NO-GO for paid production traffic** pending the external gates
listed below. Payments and product analytics default to disabled.

## Repository outcome

- 66 production-readiness tasks are complete and verified.
- 8 tasks require production authority, external professional review or real
  provider state and are marked `[!]` in the source checklist.
- 4 growth experiments remain intentionally deferred by the checklist rule.
- Unverified PDFs, books, media, models and clinical modules are not served,
  indexed or sold. Rights-review placeholders replace the affected experiences.
- The release uses Node 22, pnpm 11.25, Next.js 16.4.6, React 19.3.1,
  Firebase 12.19.0 and Firebase Admin 14.5.1.

## Final automated evidence

| Gate | Result |
| --- | --- |
| Frozen dependency install | Pass |
| TypeScript | Pass, zero errors |
| ESLint | Pass, zero errors; 105 non-blocking cleanup warnings in legacy/experimental content |
| Unit and contract tests | 5/5 pass |
| Firestore and Storage emulator rules | 5/5 pass |
| Clinical validators | Pass, zero warnings |
| Contrast tokens | Pass in light, dark and Batman themes; minimum measured ratio 6.88:1 |
| Dependency licenses | Pass |
| Production dependency audit | Pass: no known vulnerabilities |
| CycloneDX SBOM | Generated as `sbom.cdx.json` (release artifact; ignored locally) |
| Production build | Pass on Next.js 16.4.6; 155 static pages generated |
| Browser matrix | 58 pass, 26 intentional viewport skips, zero failures across 320/375/768/1024/1100/1280/1440 px |
| Browser accessibility | No serious or critical axe violations on seven critical public journeys |
| Browser behavior | Search, quiz completion/persistence, rights suspension, keyboard menu and light/dark/Batman snapshots pass |
| Synthetic checks | Landing 200; liveness 200; protected file anonymous 401; cross-site login 403; checkout anonymous 401 |
| Bundle budget | Pass: 2.66 MiB across 234 chunks; no over-budget chunk |

### Throttled mobile performance

The smoke runner used a 375×812 viewport, 4× CPU throttling, 150 ms latency,
1.6 Mbps download and 750 Kbps upload.

| Route | LCP | CLS | INP | JS | Long tasks |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/` | 1,780 ms | 0.001 | 40 ms | 208 KiB | 463 ms |
| `/pricing` | 2,948 ms | 0.001 | 32 ms | 367 KiB | 510 ms |
| `/mcq-practice/charaka/test-1` | 1,228 ms | 0.001 | 32 ms | 186 KiB | 392 ms |

Budgets: LCP ≤ 4,000 ms, CLS ≤ 0.1, route JavaScript ≤ 2,000,000 bytes and
long tasks ≤ 750 ms. The performance script starts and stops a production server
itself, so the CI step is reproducible.

## Security and financial controls implemented

- Firebase role, entitlement, payment and audit fields are server-owned.
- Protected files require a revocation-checked session and active entitlement;
  signed URLs are short-lived. No unverified manifest entry can resolve.
- Payment transitions are transactional and monotonic. Every authenticated
  webhook delivery is recorded in an immutable event ledger, including replay
  and no-op outcomes.
- Activation verifies provider order/payment ownership, amount, currency and
  captured/paid state. Duplicate verification cannot extend access twice.
- Refund, reversal and dispute events reconcile order and entitlement state;
  manual operations are typed and audited.
- Checkout idempotency survives login/retry. A provider creation failure marks
  the local intent for reconciliation.
- Request bodies are bounded, rate limits are keyed without storing raw IP, and
  security headers/CSP have automated contract coverage.
- `PAYMENTS_ENABLED=false` and `NEXT_PUBLIC_PAYMENTS_ENABLED=false` are the safe
  defaults. Rights or approval gaps cannot accidentally expose a checkout.

## External release gates

| Task | Required owner/action | Evidence required to close |
| --- | --- | --- |
| PR-012 | Firebase production owner deploys committed rules/indexes and configures TTL | Deployment ID, active-rule readback, index/TTL export and post-deploy matrix |
| PR-045 | Production data owner runs profile-image migration | Dry-run/apply output, row counts, checksums, rejected-row disposition and rollback record |
| PR-080 | Qualified privacy professional reviews actual behavior and policy | Jurisdiction, reviewer, dated approval and required amendments |
| PR-082 | Counsel and business owner approve refund eligibility/support procedure | Dated policy approval and support decision record |
| PR-084 | Counsel validates adult/guardian policy | Jurisdiction, consent/deletion requirements and dated approval |
| PR-102 | Infrastructure owner enables backup/PITR and restores into non-production | Backup ID, start/end time, counts, RPO/RTO, approver and cleanup record |
| PR-104 | Staging operator runs real Firebase/Razorpay test-mode state matrix | Account-state results, provider event IDs, order/event/entitlement reconciliation and webhook replay evidence |
| PR-105 | Release owner reviews all evidence | Signed go-live decision after every preceding gate closes |

## Release rule

Do not deploy production rules, migrate production data, use live payment
credentials, claim legal approval, or mark the product production-ready from
repository tests alone. Keep payments disabled until PR-105 is signed. Growth
experiments GR-001–004 must not begin before that decision.
