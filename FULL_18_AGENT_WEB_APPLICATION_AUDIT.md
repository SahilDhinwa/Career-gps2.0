# Full 18-Agent Web Application Audit

**Application:** ATREYA Med / Career-gps2.0
**Repository:** `SahilDhinwa/Career-gps2.0`
**Branch and commit:** `main` at `e1241f8`
**Audit date:** 2 December 2026
**Audit type:** static, source-based, multi-specialist review
**Application changes made:** none; this report is the only new artifact from this audit

> This report includes product, engineering, security, accessibility, privacy, medical-content, and operational risk observations. The legal and medical sections are risk reviews, not legal advice or clinical validation.

## 1. Audit team and method

The review was executed in waves because the workspace supports three specialist agents alongside the lead at a time. The lead coordinator validated and deduplicated the evidence from 17 specialist audits.

| # | Specialist role | Primary scope |
|---:|---|---|
| 1 | Lead Audit & Coordination | Scope, evidence validation, conflict resolution, priorities, final report |
| 2 | Architecture & Code Quality | Boundaries, server/client design, cohesion, maintainability |
| 3 | UI & Responsive Design | Visual system, responsive layout, themes, typography, states |
| 4 | UX & User Journey | Discovery, auth, learning, purchase, recovery and error journeys |
| 5 | Accessibility | WCAG-oriented semantics, keyboard, focus, motion and assistive technology |
| 6 | Security & Privacy | Access control, APIs, secrets, tracking, headers and privacy boundaries |
| 7 | Performance & Core Web Vitals | Hydration, bundles, assets, third parties, LCP/INP/CLS risks |
| 8 | Backend & API | Contracts, validation, state transitions, idempotency and robustness |
| 9 | Database & Data Integrity | Firestore schemas, ownership, transactions, migrations and retention |
| 10 | Authentication & Authorization | Session lifecycle, claims, roles, revocation and entitlements |
| 11 | Testing & QA | Test infrastructure, critical coverage, CI gates and testability |
| 12 | DevOps, Deployment & Configuration | Reproducibility, configuration, CI/CD, observability and runbooks |
| 13 | SEO & Discoverability | Metadata, sitemap, robots, links, canonicals and search |
| 14 | Dependency & Supply Chain | Framework support, lockfile, third-party code and dependency governance |
| 15 | Dead Code & Unnecessary Complexity | Orphans, duplication, unused code/assets and cleanup risk |
| 16 | Monetization & Conversion | Packaging, paywalls, checkout, renewal, funnel and ethical growth |
| 17 | Analytics & Observability | Product events, data quality, dashboards, logs, metrics and alerts |
| 18 | Legal, Compliance & Content Safety | Policies, health claims, rights provenance, minors and disclosures |

### Repository coverage

- 146 App Router page routes.
- 15 API route handlers.
- 31 shared React components.
- Approximately 77 MB under `public/`.
- Authentication, Firebase, Razorpay, admin, CMS, analytics, Diagnosis Hub, clinical-content registries, pricing, legal pages, e-books, MCQs, BAMS hubs, interactive modules, SEO files and deployment configuration.

### Important execution limitation

The repository has no installed dependencies, no lockfile, and the audit host has no usable Node runtime. Therefore no production build, TypeScript run, lint run, browser automation, Lighthouse, axe, Firebase emulator, live Razorpay transaction or dependency scanner was executed. Findings below are source-confirmed unless explicitly described as an assurance gap or runtime risk.

## 2. Severity model

| Severity | Meaning |
|---|---|
| Critical | Direct revenue/access-control failure or severe user/safety exposure requiring immediate action |
| High | Material security, financial, clinical-safety, trust, availability or primary-journey risk |
| Medium | Significant quality, accessibility, maintainability, data or conversion problem |
| Low | Limited impact, cleanup, documentation or defense-in-depth improvement |

## 3. Lead coordinator: consolidated executive findings

### Immediate release blockers

1. **Premium files and pages are not protected.** `PremiumGate` is unused, it is client-only, and the underlying PDFs live in `public/`. Payment and content delivery are architecturally disconnected.
2. **The payment state machine has a race.** A late `payment.failed` webhook can overwrite a concurrently completed order to `failed`; a later retry can then extend entitlement twice.
3. **Client verification does not confirm captured amount/state with Razorpay.** A signed but not finally captured payment can potentially activate access, depending on provider configuration.
4. **Several health modules make strong prescriptive or universal-safety claims without the Diagnosis Hub's evidence/safety controls.** Claims involving babies, inhaled smoke, disease prevention, diagnostic superiority and treatment effects require immediate clinical review.
5. **Primary journeys are broken.** Post-authentication Skip Intro does not dismiss the overlay; ten Prof I/III cards point to nonexistent routes; two featured e-book PDF actions use wrong filenames.
6. **Authorization-sensitive user fields share a client-writable document, but Firestore rules are not in the repository.** This is a high assurance gap until deployed rules are inspected and tested.

### Highest-leverage platform priorities

- Restore a lockfile and supported runtime, upgrade from unsupported Next.js 13, and establish CI.
- Move static pages back to server components; 137 of 146 pages currently use `"use client"`.
- Consolidate analytics; two incompatible systems currently write to the same `visitors` collection.
- Add route/asset contract checking, clinical-data validation, payment concurrency tests and browser smoke tests.
- Correct systemic color contrast, keyboard/focus behavior, mobile navigation and e-book mobile layout.
- Introduce unique metadata, canonicals and accurate sitemap timestamps.
- Define content rights provenance before monetizing university papers, PDFs and templates.

## 4. Architecture & code quality audit

### A-01 — High — App Router is used as an almost entirely client-rendered application

**Evidence:** 137 of 146 pages begin with `"use client"`. Static catalogs such as `app/bams-hub/notes/page.tsx:1` and `app/bams-hub/papers/page.tsx:1`, plus large educational prose such as `app/short-notes/swasth-vritta/paper-1/chapter-2/page.tsx:1`, are hydrated as client modules.

**Impact:** Static content, question banks and route shells add JavaScript, parse/compile work and memory cost. Security and data boundaries are also harder to reason about.

**Action:** Default pages to server components. Isolate stateful widgets as small client islands. Keep content/catalog data and public route shells on the server.

### A-02 — High — Premium authorization has no architectural boundary

`components/PremiumGate.tsx:29-50` is the only gate definition and has no consumers. Content files are served directly from public directories, while server payment activation at `lib/payments/razorpay.ts:190-205` has no content-delivery consumer.

**Action:** Create one server entitlement service used by protected layouts, route handlers and private signed-file delivery. Client gating must be presentation only.

### A-03 — High — Core domains are monolithic route components

- `app/admin/page.tsx`: 1,670 lines and 27 `useState` calls covering users, analytics and CMS.
- `app/e-books/page.tsx`: catalog, full book data, reader logic and UI in one client file.
- 3D studio pages exceed 1,100 lines each.

**Action:** Separate typed data, server loaders, domain services, feature hooks and focused components. Split admin into route segments or independent panels.

### A-04 — Medium — Static content and presentation are tightly coupled

E-book content begins around `app/e-books/page.tsx:41`; note and paper inventories are embedded in page files (`app/bams-hub/notes/page.tsx:7-50`, `papers/page.tsx:7-79`).

**Action:** Move content to typed data/MDX with schema validation. Follow the stronger Diagnosis Hub pattern: server selection in `app/diagnosis-hub/page.tsx:4-24` and focused UI components.

### A-05 — Medium — Root landmark ownership is inconsistent

The root layout owns `<main>` at `app/layout.tsx:72-74`, while at least 17 routes render another `<main>`, such as pricing at `app/pricing/page.tsx:28`.

**Action:** Choose exactly one main-landmark owner per document.

## 5. UI & responsive-design audit

### UI-01 — High — Desktop navigation cannot reliably fit at 1024–1200 px

Desktop navigation activates at `lg` (`components/Navbar.tsx:97`), includes five destinations and three wide pills (`:98-152`), shares a non-wrapping row with auth/theme actions (`:188-250`), and uses a roughly 275 px logo at `components/Logo.tsx:20-57`.

**Action:** Keep the drawer through `lg`, reveal desktop navigation at `xl`, or introduce compact labels and a More menu. Verify 1024, 1100, 1280 and 1440 px.

### UI-02 — High — Shared foreground colors fail normal-text contrast

- Dark primary on dark background: approximately 2.50:1 (`app/globals.css:23-32`).
- Light success on near-white: approximately 3.21:1 (`:10-19`).
- Light warning on white: approximately 2.10:1.

These tokens are widely used as small foreground text. Separate decorative/fill tokens from accessible text tokens and target at least 4.5:1.

### UI-03 — High — Mobile e-book reader forces a two-page spread

`app/e-books/page.tsx:938` stays `grid-cols-2` at every width, retains page padding, uses 9–11 px text (`:951-975`) and clips inside a 460 px height.

**Action:** Use a single-page reader below `sm`, 14–16 px body type, natural/viewport height and explicit previous/next controls.

### UI-04 — High — Fixed 3D inspector obscures content

The inspector is viewport-fixed (`app/interactive-topics/sketchfab/page.tsx:955-970`) and reaches `92vw` on mobile. Use a real modal bottom sheet on mobile and a contained sticky column on desktop.

### UI-05 — Medium — Important text is below practical legibility thresholds

Examples include a 6.5 px logo tagline (`components/Logo.tsx:60-72`), 7–9 px e-book labels (`app/e-books/page.tsx:776-796`) and 9–11 px 3D controls. Use 12 px as a secondary-label floor and 14 px for controls.

### UI-06 — Medium — Reduced-motion and visual feedback are inconsistent

Homepage grid/core animation (`app/page.tsx:273-286`) and cinematic overlays are not fully covered by reduced-motion behavior. Profile upload/logout failures use native `alert()` (`app/profile/page.tsx:353-430`) instead of persistent in-system feedback.

## 6. UX & user-journey audit

### UX-01 — High — Successful authentication is followed by an unskippable delay

Login starts a separate 10-second navigation timer (`app/account/login/page.tsx:164-173`) and renders `CinematicIntro` without `onComplete` (`:477-484`). Signup repeats the pattern. Skip/Escape stops media but does not dismiss or navigate.

**Action:** Use one completion callback that clears the overlay and calls `router.replace(redirectUrl)`. Remove the independent timer.

### UX-02 — High — Ten advertised Prof I/III study destinations do not exist

Both pages state “5 Core Pillars Active” (`app/bams-scholar/prof-1/page.tsx:60-63`, `prof-3/page.tsx:60-63`) while all five nested links on each page are absent.

**Action:** Point to real shared hubs or render honest disabled Coming Soon cards. Add a route contract check to CI.

### UX-03 — High — Featured PDF actions use nonexistent filenames

- Requested: `/The Glass World (1).pdf`; actual: `public/The Glass World.pdf` (`app/e-books/page.tsx:66`).
- Requested: `/The Invisible Art Of Speaking.pdf`; actual: `public/The_Invisible_Art_of_Speaking.pdf` (`:196`).

### UX-04 — High — Search and quiz-exit links contain verified 404s

- Missing `/dravyaguna` from `components/GlobalSearchBar.tsx:61-65`.
- Misspelled `/mcq-practice/agada-tantra` exits in the Agad Tantra batch routes.
- Missing `/scholarships` from `app/the-unspoken-aura/page.tsx:98-102`.

### UX-05 — Medium — Signup/login can enter split client/server auth states

Firebase client authentication succeeds before server-session creation. Failure leaves the client user signed in while cookie-protected APIs remain unauthorized (`app/account/signup/page.tsx:270-310`, `login/page.tsx:115-147`).

**Action:** Model server-session readiness explicitly or sign out the client after session-establishment failure.

### UX-06 — Medium — Recovery and persistence gaps

- No password reset flow exists.
- BAMS checklist starts with fabricated completion, uses clickable divs and loses state after refresh (`app/bams-scholar/page.tsx:19-35`, `:487-505`).
- No custom `not-found.tsx`, `error.tsx`, `global-error.tsx` or route loading files exist.

## 7. Accessibility audit

### AX-01 — High — Mobile navigation remains focusable while visually closed

The trigger lacks `aria-expanded`/`aria-controls` (`components/Navbar.tsx:253-264`), while `max-h-0 opacity-0` leaves drawer links focusable (`:271-315`). Icon-only theme controls lack accessible names.

### AX-02 — High — E-book modal is not keyboard/screen-reader modal

The cover trigger and page-turn regions are clickable divs; the overlay has no dialog role, modal state, focus trap, initial focus, Escape handling or restoration (`app/e-books/page.tsx:750-760`, `:880-989`).

### AX-03 — High — 2D botanical hotspots are mouse-only SVG groups

Interactive `<g onClick>` elements at `app/interactive-topics/two-d/page.tsx:668`, `:705`, `:715` and `:761` have no keyboard semantics or accessible names.

### AX-04 — Medium — Global structural barriers

- Nested main landmarks across at least 17 routes.
- No skip-to-content link before repeated global navigation.
- Hindi/Sanskrit content lacks `lang="hi"` / `lang="sa"` annotations.
- Focus outlines are removed without equivalent replacement on important controls.

### Accessibility strengths

Auth fields are labelled, auth errors use `role="alert"`, payment results use `role="status"`, Diagnosis Hub uses strong ARIA state patterns, and decorative Batcave content is hidden from assistive technology.

## 8. Security & privacy audit

### SEC-01 — Critical — Paid resources are publicly retrievable

See A-02 and MON-01. Move premium content out of `public/`, authorize on the server and issue short-lived signed URLs.

### SEC-02 — High assurance gap — Firebase rules are not version-controlled

Client code creates/updates `users/{uid}` (`lib/auth/account.ts:59-85`, `app/profile/page.tsx:388-392`), while the same document stores `role`, `isPremium`, plan, expiry and payment metadata (`lib/payments/razorpay.ts:190-205`). No `firestore.rules`, `storage.rules` or emulator tests exist.

**Action:** Commit rules that allow only explicit profile/progress fields. Move entitlements to server-owned documents and test forbidden-field/cross-user access.

### SEC-03 — High — Analytics combines raw IP, name and precise coordinates indefinitely

Coordinates are rounded to four decimals and accuracy is retained (`components/VisitorTracker.tsx:357-370`). The API stores these with raw IP/name (`app/api/track-visitor/route.ts:379-443`); visitor documents have no expiry.

**Action:** Remove GPS unless essential, reduce precision, truncate/hash IP after abuse checks, separate datasets and implement TTL/deletion.

### SEC-04 — Medium — Payment verification does not independently verify settlement

`app/api/razorpay/verify/route.ts:67-82` validates the signature but does not fetch provider state, amount or currency. Require matching captured/paid status or make the signed captured webhook authoritative.

### SEC-05 — Medium — Public JSON endpoints have no body limit or abuse throttling

Session, order, verification and webhook handlers buffer unbounded bodies; expensive session/order endpoints lack rate limits. Reuse the bounded parser/rate-limit pattern already present in analytics.

### SEC-06 — Medium — No source-controlled browser security policy

`next.config.js` has no CSP, HSTS, Referrer Policy, Permissions Policy or frame policy. Add tested headers, nonces/hashes, minimal third-party allowlists and a sandboxed Sketchfab embed.

## 9. Performance & Core Web Vitals audit

### PERF-01 — High — Global Firebase cost and excessive hydration

`app/layout.tsx:69-76` mounts AuthContext and direct Firestore analytics globally. Every visitor downloads Firebase Auth/Firestore even on public static pages.

**Action:** Resolve session/entitlement server-side and lazy-load account/analytics client islands.

### PERF-02 — High — E-book route eagerly ships all reader content and heavy covers

The full book content is embedded in `app/e-books/page.tsx:47-342`. Two CSS-background covers total roughly 3.1 MB and bypass `next/image` optimization.

**Action:** Load selected book/page on demand, code-split the reader and use responsive WebP/AVIF through `next/image`.

### PERF-03 — Medium — 3D route loads two viewer stacks

Default Sketchfab mode mounts an autoplay iframe (`app/interactive-topics/sketchfab/page.tsx:674-685`) while Model Viewer is loaded unconditionally at `:400-405`.

**Action:** Load only the selected engine and use click-to-load/poster behavior.

### PERF-04 — Medium — Font loading is duplicated

`next/font` configures Cinzel, Syne, DM Sans and Kalam, while `app/globals.css:2` adds a Google stylesheet for duplicate Cinzel plus Devanagari. Remove the CSS import and use one font pipeline.

### PERF-05 — Medium — Header geometry changes after hydration/auth resolution

Mounted theme control and anonymous auth actions occupy different widths (`components/Navbar.tsx:197-250`), creating likely CLS at constrained widths. Reserve stable geometry or render server-known state.

## 10. Backend & API audit

### API-01 — High — `payment.failed` can overwrite a paid order and defeat idempotency

Failure handling reads then later updates outside a transaction (`app/api/razorpay/webhook/route.ts:75-90`). Successful activation is transactional (`lib/payments/razorpay.ts:107-214`). A stale failure can overwrite `paid`; a later captured retry no longer sees the idempotency guard and can extend access again.

**Action:** Make all transitions transactional and monotonic. Never allow `paid → failed`; store later events append-only with provider event IDs.

### API-02 — Medium — Order creation is non-idempotent across Razorpay and Firestore

Each request creates a provider order before the local record (`app/api/razorpay/route.ts:59-95`). Failure after provider success produces orphan orders, and retry creates another.

**Action:** Use a checkout intent/idempotency key, reuse recent unexpired created orders and reconcile abandoned/orphan orders.

### API-03 — Medium — CMS queues silently truncate

Submission listing returns only 100 items and content libraries 50+50 without cursors (`app/api/admin/cms/submissions/route.ts:181-217`, `app/api/admin/cms/route.ts:183-242`). Older pending work can disappear from the management UI.

**Action:** Add stable cursor pagination, filters and GET-by-ID.

### API-04 — Low — Domain conflicts map to generic 500 responses

Payment verification maps missing order, ownership and invalid state to 500. Introduce typed errors and use 400/403/404/409/502 appropriately with correlation IDs.

## 11. Database & data-integrity audit

### DB-01 — High — Two analytics schemas share one collection

Legacy auto-ID route-view documents and UUID visitor profiles both live in `visitors`, causing double counts, incompatible field meaning and corrupt migration semantics.

**Action:** Stop legacy writes, version schemas, separate events from profiles and reconcile historical data explicitly.

### DB-02 — High — Payment status race can corrupt order state

See API-01. Add a payment-event ledger with unique provider event IDs so idempotency does not depend on one mutable status string.

### DB-03 — Medium — Manual premium grants preserve stale expiry

Admin mutation changes only `isPremium` (`app/api/admin/users/route.ts:214-240`). An expired `premiumExpiresAt` remains, so AuthContext still evaluates the grant as inactive (`context/AuthContext.tsx:127-141`).

**Action:** Use typed grant/revoke/extend operations and update source, plan, expiry, actor and reason atomically.

### DB-04 — Medium — Profile creation is a check-then-overwrite race

`ensureScholarProfile` reads then performs non-merge `setDoc` with a client ISO timestamp (`lib/auth/account.ts:59-85`). A concurrent server entitlement write could be erased.

**Action:** Use server create-only/transaction semantics and `serverTimestamp()`.

### DB-05 — Medium — Base64 avatar bloats the authoritative user document

Up to 700,000 base64 characters are stored in `users/{uid}.photoURL` along with progress and entitlement data (`app/profile/page.tsx:381-392`). Move images to object storage and split profile/progress/entitlement documents.

### DB-06 — Medium — Aggregate analytics counters are hot spots

Every accepted visit reads/writes `analytics_stats/global` and the current daily row inside a multi-document transaction (`app/api/track-visitor/route.ts:323-492`). Instrument contention; move to sharded counters or asynchronous aggregation as traffic grows.

## 12. Authentication & authorization audit

### AUTH-01 — High — Diagnosis reviewer revocation can lag for five days

`lib/auth/reviewer.ts:12-40` trusts the reviewer claim embedded in the session cookie and does not check live user state/claims. Admin and CMS reviewer helpers do check live claims.

**Action:** Centralize typed role verification, check revocation, disabled state and current claims for every privileged role.

### AUTH-02 — Medium — Logout does not revoke copied server sessions

`app/api/auth/logout/route.ts:29-48` only clears the local cookie. A stolen cookie remains valid until expiry. Add sign-out-all/revoke capability, shorter privileged sessions and recent-auth/MFA for sensitive operations.

### AUTH-03 — Medium — Effective entitlement is a mutable boolean

All paid plans collapse to `isPremium: true`, despite different advertised features. Either make plans duration-only or enforce feature keys server-side.

### Authentication strengths

Redirect validation is defensive, session creation checks token recency/revocation, cookies are HTTP-only/Secure/SameSite, admin auth rechecks live claims, and cached user data strips role/premium before restoration.

## 13. Testing & QA audit

### QA-01 — High — No automated tests or CI exist

`package.json:6-12` has no test script; no test files, runner, browser automation, coverage tooling or workflow exist across 146 pages and 15 APIs.

### QA-02 — High — Financial/auth state machines lack integration and concurrency tests

Required cases include concurrent verify/captured events, failed-after-paid, replay, wrong amount/currency/owner, uncaptured payments, revoked claims, disabled users and expired manual grants.

### QA-03 — High — Clinical validators are not release-blocking

Pure validators exist under `data/diagnosis/`, but active public rendering does not assert them and CI does not fail on evidence/clinical-integrity errors.

**Action:** Add a test importing every registry and requiring zero error-level validation findings plus explicit warning allowlists.

### QA-04 — High — No internal-route/public-asset contract test

Current broken links and PDF filenames prove the gap. Build a route registry checker and production Playwright crawl that fail on unexpected 404/500 responses.

### QA-05 — Medium — No browser/accessibility/visual matrix

Test representative templates at 320, 375, 768, 1024, 1280 and 1440 px across light/dark/Batman, keyboard-only, reduced motion and selected visual snapshots.

## 14. DevOps, deployment & configuration audit

### OPS-01 — High — Builds are not reproducible

No lockfile, Node version, `packageManager` or `engines` field exists. README presents four package managers. Restore one lockfile and require frozen installs.

### OPS-02 — High — Environment prerequisites are undocumented and unvalidated

README is the generic create-next-app template. No `.env.example` exists. Firebase and Razorpay requirements are scattered across code, and client/server Firebase project IDs are not cross-checked.

### OPS-03 — High — Firebase operations are outside version control

No rules, indexes, emulator config or TTL config is committed. Application rollback cannot restore matching data policy.

### OPS-04 — Medium — Observability is unstructured console output

There are no request IDs, structured logger, tracing, metrics, alerts or error SDK. Add redacted structured events for auth, payment, webhook, entitlement, CMS and migration outcomes.

### OPS-05 — Medium — Health and runbooks are insufficient

`/api/admin/health` requires an admin and checks only Firestore. There are no deployment, rollback, migration, backup/PITR, secret rotation, claim revocation or incident procedures.

## 15. SEO & discoverability audit

### SEO-01 — High — 141 of 146 pages share generic metadata

Only five legal/about/contact pages define route metadata. Core content inherits `ATREYA Med` and one generic description from `app/layout.tsx:12-18`.

**Action:** Use a title template plus server-generated title, description, canonical and index policy from typed route/content data.

### SEO-02 — High — Internal links expose confirmed 404s

See UX-02 through UX-04. Centralize routes, add redirects for migrations/spelling and block CI on unresolved links.

### SEO-03 — Medium — Sitemap timestamps are fabricated

`app/sitemap.ts:5` assigns `new Date()` to every URL each generation. Use real source/CMS dates or omit `lastModified`.

### SEO-04 — Medium — Duplicate 3D pages have no canonical decision

Both Sketchfab and Terrarium are in the sitemap and differ by only about 42 lines. Choose one canonical URL and redirect the other.

### SEO-05 — Medium — Canonical/social/structured metadata is absent

There is no `metadataBase`, canonical, Open Graph, Twitter image or JSON-LD. Add truthful `Organization`/`WebSite`, breadcrumbs and content-specific metadata after route cleanup.

### SEO-06 — Medium — Search covers only ten manual destinations

`components/GlobalSearchBar.tsx:11-72` indexes ten entries for 146 routes. Generate search, sitemap and metadata from one route/content registry.

## 16. Dependency & supply-chain audit

### DEP-01 — High — Next.js 13.5.1 is unsupported

`package.json:17` pins Next 13.5.1. Official vendor support policy no longer supports Next 13. Plan a staged upgrade to a supported LTS and upgrade React/ESLint config compatibly.

### DEP-02 — High — Exact transitive dependency exposure cannot be audited

Without a lockfile, the same commit can install different transitive versions. Restore deterministic installs before running SCA, license analysis or generating an SBOM.

### DEP-03 — High — Third-party JavaScript lacks a source-control/integrity boundary

Razorpay checkout is dynamically injected (`components/PremiumPaymentButton.tsx:57-85`); Google Model Viewer and an unsandboxed Sketchfab iframe are loaded by 3D routes. There is no CSP, nonce, SRI or iframe sandbox.

**Action:** Maintain an approved third-party register, self-host/pin where supported, use a tested CSP, click-to-load embeds and minimum iframe capabilities.

### DEP-04 — Medium — No supply-chain governance

No automated updater, SCA, `SECURITY.md`, SBOM, license policy, provenance or CI exists. Add these after the lockfile is restored.

### DEP-05 — Low — `supports-color` is an unused direct dependency

Remove it after restoring the lockfile and verifying the build/tests.

## 17. Dead code & unnecessary complexity audit

### DC-01 — High — Duplicate analytics writers

Remove `components/AnalyticsTracker.tsx` after moving required page views to the server analytics contract.

### DC-02 — High — Orphan legacy routes total 2,587 lines

- `app/diagnosis-hub-server/page.tsx` — 1,422 lines.
- `app/dincharya/page.tsx` — 997 lines.
- `app/about-later/page.tsx` — 168 lines.

Only robots exclusions reference them. Check access logs/external links, redirect, then delete.

### DC-03 — High — Near-identical 3D pages duplicate about 1,100 lines

`sketchfab/page.tsx` and `terrarium/page.tsx` differ by only about 42 lines. Extract one component and redirect the alias.

### DC-04 — Medium — Quiz engine is copied across 17 pages

The repeated 5,255 lines should become a typed `QuizPlayer` plus per-route data/config.

### DC-05 — Medium — Verified unused source

Candidates include `components/Matchmaker.tsx`, `lib/roadmaps.ts`, `components/BatmanModeButton.tsx`, `components/AtreyaMark.tsx` and `Batman.html`.

`PremiumGate.tsx` is also unused, but **must not be deleted as ordinary dead code**. Strengthen and integrate its presentation layer after server entitlement protection is built.

### DC-06 — Medium product decision — Experimental lab is oversized and public

`app/experimental` contains 21 routes and roughly 6,014 lines. It is promoted in search/home while blocked in robots. Move it behind an admin/dev flag or separate preview deployment if still required.

## 18. Monetization & conversion audit

### MON-01 — Critical — Payment does not control content delivery

See SEC-01. This must be fixed before relying on paid plans.

### MON-02 — High — Pricing promises tier-specific features that are not enforceable

`lib/payments/plans.ts:18-72` advertises progressive features; code grants one boolean. Recommended near-term model: one Pro feature set differentiated only by 30/180/365-day validity and transparent savings.

### MON-03 — High — There is no measurable purchase funnel

No events exist for paywall view, pricing view, plan selection, auth interruption, checkout start/success/failure, unlock or renewal.

**Action:** Add a typed funnel after consolidating analytics:

`content_preview → paywall_view → pricing_view → plan_select → auth_start/auth_complete → checkout_start → checkout_success/failure → content_unlock → renewal`

### MON-04 — High — Upgrade discovery is buried

Navbar has no pricing/upgrade action, homepage BAMS calls go directly to hubs, and the contextual gate is unused. Add free-user Upgrade to Pro, a concise homepage value block and meaningful previews with natural paywall boundaries.

### MON-05 — High — Refund/dispute events do not reconcile access

Webhook handles captured/paid/failed only. Build an append-only payment/entitlement ledger and documented refund/dispute policy before scaling sales.

### MON-06 — Medium — Checkout loses selected plan across login

Every plan redirects to `/account/login?redirect=/pricing` (`components/PremiumPaymentButton.tsx:109-111`). Preserve validated `planId` and source, then offer one-click resume after authentication.

### MON-07 — Medium — Purchase and renewal lifecycle is passive

Success ends in inline text; renewal appears only in profile. Add a success receipt/validity/next-step screen and in-product reminders at measured, non-intrusive intervals.

### Ethical growth experiments after P0/P1 fixes

1. Free preview with a contextual paywall.
2. Honest duration/value comparison.
3. Exam-season Prof/AIAPGET packs without fake scarcity.
4. Institutional seats after manual demand validation.
5. Referral validity credits with abuse/refund reversal controls.
6. Protected e-book bundles only after rights verification.

Avoid fake countdowns, undisclosed clinical affiliates, manipulative scarcity and recurring billing without full mandate/cancellation/compliance support.

## 19. Analytics & observability audit

### AN-01 — High — Incompatible analytics systems corrupt data meaning

Legacy route-view documents and new visitor profiles share `visitors`. Retire the legacy writer and separate immutable events, visitor profiles and aggregates with explicit schema versions.

### AN-02 — High — Migration overstates unique visitors

Migration counts each legacy auto-ID route document as one visitor (`app/api/admin/analytics/migrate/route.ts:151-166`). Classify by source/schema, reconcile what is defensible and establish a clean baseline when identity reconstruction is impossible.

### AN-03 — High — Product analytics cannot answer learning or revenue questions

New taxonomy contains only `visit`, `profile`, `location`, and appears on four BAMS routes. Add typed page/search/content/quiz/paywall/auth/checkout/renewal events with event IDs and deduplication keys.

### AN-04 — High — Payment/entitlement health is absent from admin reporting

Admin analytics shows traffic only. Add a restricted financial-operations view reconciling provider/local order state, entitlement state, stale created orders, conflicting terminal states, refunds and webhook errors.

### AN-05 — High — Operational observability has no structure or alerts

Introduce redacted structured logs, request IDs, exception reporting, latency/error metrics and alerts for auth/payment/webhook/entitlement/CMS/migration failures.

### AN-06 — Medium — Analytics identity and retention are excessive

Minimize raw IP/location/name storage, define TTL/anonymization, hide raw IP by default and document deletion.

## 20. Legal, compliance & content-safety audit

### LEG-01 — High — Prescriptive health claims bypass clinical safety controls

Examples include copper-water quantities and disease-prevention claims (`app/atreya/daily-regimen/page.tsx:140-167`), nasal oil described as safe for all ages including babies (`:331-350`), smoke inhalation guidance (`:342-359`), a “Clinical Prakriti Readout” (`app/atreya/diagnostics/page.tsx:116-170`) and a claim that Ayurveda detects disease four stages before modern labs (`app/atreya/gateway-curriculum/page.tsx:105-115`).

**Action:** Pause/relabel until qualified clinical review. Separate tradition, evidence status, advice, contraindications/interactions and emergency escalation. Remove universal safety and diagnostic-superiority language. Seek professional medical and jurisdiction-specific regulatory review.

### LEG-02 — High — Privacy policy understates location/analytics retention

The code stores precise location, accuracy, raw IP and name without visitor TTL, while policy language says “optional approximate” GPS and does not define this record's retention.

**Action:** Minimize first, then disclose purpose, precision, recipients, retention and deletion. Obtain privacy counsel for applicable jurisdictions.

### LEG-03 — High — Refund/access rule cannot be applied consistently

Policy depends on content being “activated and accessed,” but files are public and no authoritative protected-resource access event exists. Protect content and use a narrow, disclosed first-access event only if counsel approves the rule.

### LEG-04 — High assurance gap — Distributed asset rights are undocumented

Public directories contain university papers, answers, handwritten notes and practical templates described as “official.” No rights manifest, source institution, permission, attribution or takedown process exists.

**Action:** Create a rights register with creator/source/license/permission/permitted-use/attribution/expiry/takedown data. Quarantine unverified assets and obtain IP review before monetizing.

### LEG-05 — Medium — Account creation lacks just-in-time policy notice

Add concise Terms/Privacy links with policy dates beside both signup methods. Record acceptance only if counsel requires affirmative consent.

### LEG-06 — Medium — Third-party and local-storage disclosures are incomplete

Policy omits Google Fonts/Model Viewer, Sketchfab, external textures and the breadth of user/payment/role data cached in local storage. Self-host where practical, minimize cached fields and update disclosure.

### LEG-07 — Medium — NCISM/official language can imply endorsement

Use precise, evidenced language such as “independently mapped to the published NCISM curriculum,” add non-affiliation text and reserve “official” for verified issuing/rights situations.

### LEG-08 — Medium — No minor/age or accessibility policy exists

Decide the intended minimum age and publish the appropriate restriction or guardian process with counsel. Add an accessibility statement that names the target standard, known limitations, contact path and review date.

### Content-safety strengths

Merchant/support details are centralized; pricing links all major policies; refund process is clearly described; Terms include an educational disclaimer; and the active Diagnosis Hub handles non-diagnosis language, red flags, evidence state and treatment restraint unusually well. Preserve and extend that model to all health-content routes.

## 21. Integrated remediation roadmap

### Phase 0 — Immediate containment and truthfulness (before further paid promotion)

1. Move premium files out of `public/`; implement server entitlement checks and signed delivery.
2. Make payment transitions monotonic and transactional; verify provider amount/currency/captured status.
3. Disable or clinically review high-risk health claims and add point-of-use safety/evidence context.
4. Fix post-authentication intro completion.
5. Fix/disable all verified missing routes and wrong PDF filenames.
6. Inspect deployed Firestore rules immediately; commit strict allowlist rules and emulator tests.
7. Align paid-plan promises with either duration-only or real server-enforced feature entitlements.

### Phase 1 — Reproducible, testable release foundation

1. Choose a package manager, restore a lockfile and pin Node/package-manager versions.
2. Upgrade Next.js and related packages to a supported LTS through staged migrations.
3. Add CI: frozen install, typecheck, lint, clinical validators, route/asset check, tests and production build.
4. Add Firebase rules/index/TTL configuration and `.env.example` to version control.
5. Add payment/auth emulator integration tests and Playwright smoke/accessibility tests.
6. Add structured logging, request IDs and payment/auth/webhook alerts.

### Phase 2 — Global product quality

1. Convert static pages to server components and isolate client islands.
2. Repair contrast tokens, focus styles, mobile navigation and skip link.
3. Replace mobile e-book spread with a single-page accessible dialog.
4. Fix 3D inspector behavior and keyboard-enable 2D hotspots.
5. Add password recovery, custom 404/error surfaces and persisted semantic progress controls.
6. Add unique metadata/canonicals/social previews and generate search/sitemap from one route registry.

### Phase 3 — Data and maintainability

1. Remove the legacy analytics writer and reconcile mixed historical data.
2. Split events, visitor profiles, aggregates and financial operations into versioned schemas.
3. Merge duplicate 3D implementations and extract `QuizPlayer`.
4. Redirect/delete orphan legacy routes and confirmed unused source/assets.
5. Move profile images to object storage and split profile/progress/entitlement records.
6. Move experimental routes to a controlled preview/admin surface.

### Phase 4 — Ethical growth

1. Instrument the complete privacy-conscious funnel.
2. Add contextual previews/paywalls and purchase-success onboarding.
3. Test duration-value packaging and exam-season bundles.
4. Add measured renewal reminders.
5. Validate institutional demand and referrals only after entitlement, refunds, analytics and abuse controls are reliable.

## 22. Required verification after remediation

### Build and supply chain

- Frozen clean install using the committed lockfile.
- `typecheck`, lint, tests and production build in CI.
- Lockfile-based SCA, secret scan, license policy and SBOM artifact.

### Security and data

- Firebase emulator rules tests for cross-user access and forbidden role/entitlement fields.
- Anonymous/free/expired/paid/refunded/admin/reviewer access matrix.
- Direct premium file URLs rejected without authorization; signed URLs expire.
- Body-limit, rate-limit and security-header tests.
- Privacy retention/TTL/deletion verification.

### Payments

- Captured + verify concurrency.
- Failed after paid; paid after failed.
- Duplicate event replay.
- Wrong amount/currency/order owner.
- Uncaptured provider payment.
- Refund/dispute reconciliation.
- Orphan/abandoned order reconciliation.

### Product and accessibility

- Link and exact-case asset crawl across all routes.
- 320, 375, 768, 1024, 1100, 1280 and 1440 px.
- Light, dark and Batman themes.
- Keyboard-only, screen reader, 200%/400% zoom and reduced motion.
- Focus trap/restoration for menus/readers/dialogs.
- WCAG contrast validation for every semantic foreground/surface pair.

### Clinical/content/legal

- Zero error-level clinical registry validator results before build.
- Qualified clinical review of every actionable health claim.
- Rights register completed for every distributed/monetized asset.
- Pricing, entitlement, refund, privacy and third-party disclosures reconciled with actual behavior.

## 23. Strengths to preserve

- Payment activation is centralized and normally transactional/idempotent.
- Session cookies and admin authorization show strong defensive practices.
- CMS workflows use validation, locks, version checks, independent reviewer enforcement and audits.
- Diagnosis Hub provides a strong model for responsible educational medical content.
- Pricing is transparent about INR totals, one-time payment, no auto-debit, Razorpay, policies and support.
- Semantic tokens and shared layout components provide leverage for global fixes.
- Pure clinical validators already exist and can be promoted into release gates.
- Analytics API contains useful bounded parsing, origin checks, UUID validation and transactional deduplication.
- Redirect validation is unusually robust.

## 24. Final assessment

The repository contains substantial product work and several well-designed subsystems, especially the Diagnosis Hub safety model, CMS review controls, redirect validation and the normal payment-activation transaction. The main problem is not a lack of features; it is that production boundaries and operating discipline have not caught up with the product's scope.

The correct order is:

1. protect paid content and payment state;
2. remove unsafe or unsupported claims and broken journeys;
3. make releases reproducible and tested;
4. repair global accessibility/performance/SEO foundations;
5. consolidate data and duplicate code;
6. only then optimize conversion and add new monetization features.
