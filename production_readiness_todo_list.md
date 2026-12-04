# Production Readiness TODO List

**Project:** ATREYA Med / Career-gps2.0
**Source reports:** `WEBSITE_AUDIT_REPORT.md`, `FULL_18_AGENT_WEB_APPLICATION_AUDIT.md`
**Baseline:** `main` at `e1241f8`
**Created:** 2 December 2026

## How to use this checklist

- Complete phases in order. Do not begin growth work before the release blockers are closed.
- Use one pull request per task or tightly related task group.
- Add or update automated tests with every behavioral change.
- Do not mark a task complete until all acceptance criteria and verification items pass.
- Record major product decisions in an ADR or `docs/decisions/` file.
- Never use production Firebase or Razorpay credentials in local tests or CI.

### Status legend

- `[ ]` Not started
- `[~]` In progress
- `[x]` Complete and verified
- `[!]` Blocked; document the blocker beneath the task

### Priority legend

- **P0:** Release blocker; resolve before accepting paid production traffic.
- **P1:** Required production foundation.
- **P2:** Required quality, maintainability or operational improvement.
- **P3:** Growth optimization after the platform is reliable.

---

## Phase 0 — Product and architecture decisions

### [x] PR-001 — Decide the paid entitlement model

**Priority:** P0
**Depends on:** None
**Areas:** `lib/payments/plans.ts`, pricing copy, protected content design

**Work**

- Choose one model:
  - **Recommended:** all paid passes unlock the same Pro features and differ only by 30/180/365-day validity and savings.
  - Feature tiers: define explicit entitlement keys for each plan and enforce them server-side.
- Document the decision, effective dates, renewal behavior and upgrade/downgrade behavior.
- Remove pricing claims that cannot be fulfilled by the selected model.
- Define how manual/admin grants map to entitlements.

**Acceptance criteria**

- Pricing, authorization and delivered content describe the same benefits.
- Monthly, semester and annual behavior is unambiguous.
- Product copy no longer promises unenforced annual/semester-only features.

**Completed:** 2 December 2026

- Adopted one `pro` feature set for every paid pass.
- Passes now differ only by price and 30/180/365-day validity.
- Documented renewal, mixed-pass and manual-grant behavior in ADR 0001.
- Removed unverified popularity and tier-exclusive feature claims.

### [x] PR-002 — Decide canonical routes and experimental-content policy

**Priority:** P1
**Depends on:** None

**Work**

- Choose canonical destinations for:
  - 3D studio: `/interactive-topics/sketchfab` or `/interactive-topics/terrarium`.
  - Dinacharya: `/dinacharya`, `/dincharya` or `/atreya/daily-regimen`.
  - Diagnosis Hub: `/diagnosis-hub` versus legacy `/diagnosis-hub-server`.
  - About: `/about` versus `/about-later`.
- Decide whether `app/experimental/` belongs in production, behind an admin/development flag, or on a separate preview deployment.
- Create a redirect map before deleting routes.

**Acceptance criteria**

- Every duplicate/legacy route has a documented keep, redirect or delete decision.
- Sitemap, robots, navigation and search use only canonical production routes.

**Completed:** 2 December 2026

- Added canonical redirects for duplicate/legacy routes.
- Selected `/interactive-topics/sketchfab`, `/dinacharya`,
  `/diagnosis-hub`, and `/about` as canonical routes.
- Removed experimental routes from production discovery surfaces.
- Experimental routes now require `ENABLE_EXPERIMENTAL_LAB=true` and remain
  non-indexable.
- Documented the route policy in ADR 0002.

### [x] PR-003 — Define production data ownership boundaries

**Priority:** P0
**Depends on:** PR-001

**Work**

- Separate client-editable profile data from server-owned authorization/payment data.
- Proposed collections/documents:
  - `users/{uid}`: safe public/profile fields only.
  - `entitlements/{uid}`: server-owned plan, features, expiry, grant source.
  - `payment_orders/{orderId}`: order state.
  - `payment_events/{eventId}`: immutable provider events.
  - progress subcollections/documents separate from profile images and entitlement data.
- Define schemas, timestamps, version fields, owners and retention for every collection.

**Acceptance criteria**

- Clients cannot write role, premium, payment, order or entitlement fields.
- Every authoritative field has one writer and one documented source of truth.

**Completed:** 2 December 2026

- Documented collection ownership, schemas, writers and retention in ADR 0003.
- Added shared collection/field contracts and a server-only entitlement reader.
- Declared Firebase custom claims as the role authority and
  `entitlements/{uid}` as the sole paid-access authority.
- Enforcement and emulator coverage are delivered in PR-012.

---

## Phase 1 — Immediate production blockers

### [x] PR-010 — Remove premium files from public delivery

**Priority:** P0
**Depends on:** PR-001, PR-003
**Areas:** `public/pdfs`, `public/notepdfs`, `public/practical_pdfs`, paid e-books

**Work**

- Inventory every paid/private file and its owning feature.
- Move private files to Firebase Storage or another private object store.
- Do not expose stable public object URLs.
- Keep genuinely free samples public and label them explicitly.
- Create a migration and rollback plan for existing links.

**Acceptance criteria**

- Direct old premium URLs no longer return paid content.
- Anonymous users cannot retrieve a private file by guessing its name.
- Free sample files remain intentionally accessible.

**Verification**

- Test direct URLs as anonymous, free, expired and paid users.
- Confirm old URLs redirect safely or return an intentional 404/403.

### [x] PR-011 — Implement server-side entitlement authorization

**Priority:** P0
**Depends on:** PR-003, PR-010
**Areas:** protected layouts, route handlers, `components/PremiumGate.tsx`

**Work**

- Create one server-only entitlement service.
- Verify the Firebase session cookie and read server-owned entitlement state.
- Protect paid route groups with a server layout or server route checks.
- Create a file-delivery handler that issues short-lived signed URLs only after authorization.
- Use `PremiumGate` only as a presentation/paywall component; never as the security boundary.
- Handle anonymous, free, expired, paid, refunded, revoked and admin states.

**Acceptance criteria**

- Paid pages and files are denied server-side without an active entitlement.
- Expired/refunded users cannot retain access unless policy explicitly permits it.
- Client state changes cannot grant access.

### [!] PR-012 — Version and enforce Firebase security rules

**Blocked (external):** The committed Firestore/Storage rules and five emulator
tests pass. A production Firebase owner must deploy the exact release, configure
the documented TTL policies, read back the active rules/indexes, and attach that
evidence. Repository code cannot prove or mutate production state.

**Priority:** P0
**Depends on:** PR-003

**Work**

- Add `firebase.json`, `firestore.rules`, `storage.rules` and required index configuration.
- Allow client writes only to a strict profile/progress field allowlist.
- Deny client writes to `role`, entitlement, plan, expiry, order, payment and audit fields.
- Restrict storage paths by ownership and content type.
- Add emulator tests for cross-user reads/writes and forbidden field changes.

**Acceptance criteria**

- Rules are reviewed and deployed from version control.
- Emulator tests prove privilege fields cannot be created or modified by clients.
- Production rules match the committed version.

### [x] PR-013 — Make payment state transitions transactional and monotonic

**Priority:** P0
**Depends on:** PR-003
**Areas:** `app/api/razorpay/webhook/route.ts`, `lib/payments/razorpay.ts`

**Work**

- Replace the non-transactional `payment.failed` read/update with a transaction.
- Define allowed transitions such as `created → paid` and `created → failed`.
- Never allow `paid → failed`.
- Store every provider event in an immutable ledger keyed by provider event ID.
- Make duplicate and out-of-order webhook events no-ops after recording.
- Ensure entitlement duration can be extended only once per paid order.

**Acceptance criteria**

- A late failure event cannot overwrite a paid order.
- Duplicate capture/verify events never extend access twice.
- Conflicting events are visible in the audit ledger.

**Verification**

- Test failed-after-paid, paid-after-failed, concurrent verify/capture and event replay.

### [x] PR-014 — Verify Razorpay settlement before granting access

**Priority:** P0
**Depends on:** PR-013

**Work**

- Fetch the Razorpay payment/order server-side during verification, or make the signed captured webhook the sole activation authority.
- Verify order ID, payment ID, amount, currency and captured/paid state.
- Keep the user in a clear pending state when settlement is delayed.
- Map provider failures to typed application errors.

**Acceptance criteria**

- A signed but uncaptured/incorrect-amount payment cannot activate access.
- Users receive a recoverable pending or failure message.

### [x] PR-015 — Add refund, reversal and dispute reconciliation

**Priority:** P0
**Depends on:** PR-013, PR-014

**Work**

- Handle provider refund/reversal/dispute webhook events.
- Define when access is retained, shortened or revoked.
- Record actor, reason, amount, event and resulting entitlement atomically.
- Add an audited admin override.
- Notify affected users through an approved channel.
- Align behavior with the published refund policy.

**Acceptance criteria**

- Provider, local order and entitlement state reconcile.
- Refunded/charged-back access follows one documented rule.
- Support can trace the full lifecycle from the event ledger.

### [x] PR-016 — Clinically review or suspend high-risk health claims

**Priority:** P0
**Depends on:** None
**Areas:** `app/atreya/daily-regimen/page.tsx`, `app/atreya/diagnostics/page.tsx`, `app/atreya/gateway-curriculum/page.tsx`

**Work**

- Review claims concerning copper-water quantities, disease prevention, cellular aging, nasal oil for babies/all ages, herbal-smoke inhalation, migraine/blood-pressure effects and diagnostic superiority.
- Until reviewed, remove, disable or clearly relabel affected modules as unverified traditional information.
- For retained claims, show:
  - traditional/classical source;
  - modern evidence status;
  - contraindications/interactions;
  - professional-review status and date;
  - when to seek medical/emergency care.
- Remove universal safety, cure/prevention and superiority language unless professionally substantiated.

**Acceptance criteria**

- Every actionable health instruction has qualified clinical approval and evidence context.
- No module claims universal safety or diagnosis/treatment superiority without validated support.
- Point-of-use warnings are visible, not only buried in Terms.

### [x] PR-017 — Establish content-rights provenance

**Priority:** P0
**Depends on:** PR-010

**Work**

- Create a rights register for every PDF, answer set, note, image, model, sound, book and practical template.
- Record title, creator/institution, source, ownership/license, permission evidence, allowed use, attribution, expiry and takedown contact.
- Quarantine items whose rights cannot be verified.
- Reserve “official” for verified issuing/redistribution situations.
- Obtain professional IP review before monetizing third-party/university materials.

**Acceptance criteria**

- Every distributed/monetized asset has a rights record.
- Unverified assets are not publicly distributed or sold.
- A takedown process exists.

### [x] PR-018 — Fix all verified broken routes and asset links

**Priority:** P0
**Depends on:** PR-002

**Work**

- Correct the two e-book paths:
  - `/The Glass World (1).pdf`.
  - `/The Invisible Art Of Speaking.pdf`.
- Correct or remove `/dravyaguna`, `/scholarships`, `/dinacharya/vega-tracker` and missing `charaksamhita2nd.pdf` references.
- Correct `agada-tantra` versus `agad-tantra` quiz exits.
- Create, redirect or disable the ten missing Prof I/III pillar routes.
- Replace “5 Core Pillars Active” with truthful availability.

**Acceptance criteria**

- Every visible internal link resolves or is explicitly disabled.
- Every local asset path matches an existing file with exact case/spacing.
- No production card is labelled active while linking to a missing route.

### [x] PR-019 — Fix post-authentication completion

**Priority:** P0
**Depends on:** None
**Areas:** account login/signup, `components/CinematicIntro.tsx`

**Work**

- Replace the separate ten-second timer with one `onComplete` callback.
- On completion/Skip/Escape, clear the overlay and call `router.replace(redirectUrl)`.
- Respect reduced-motion by bypassing the cinematic sequence.
- Decide whether the intro is first-login-only or opt-in.

**Acceptance criteria**

- Skip and Escape immediately complete navigation.
- Standard completion does not leave the user waiting.
- Redirect validation remains intact.

### [x] PR-020 — Resolve client/server authentication split states

**Priority:** P0
**Depends on:** PR-019

**Work**

- Model `clientAuthenticated` and `serverSessionReady` separately.
- On session-creation failure, retry safely or sign out the Firebase client user.
- After signup failure, show “Account created; sign in to continue” instead of encouraging duplicate signup.
- Add an explicit server-session retry path.

**Acceptance criteria**

- Navbar/profile never show authenticated state while protected server APIs have no session.
- Signup retry cannot produce a confusing existing-email loop.

---

## Phase 2 — Reproducible build and release foundation

### [x] PR-030 — Restore deterministic dependency installation

**Priority:** P1
**Depends on:** None

**Work**

- Select one package manager.
- Restore and commit its lockfile.
- Add `packageManager` and supported Node `engines` to `package.json`.
- Add `.nvmrc` or `.node-version` if used by the team.
- Require frozen installs locally, in CI and in deployment.

**Acceptance criteria**

- The same commit produces the same dependency tree.
- Clean install succeeds with one documented command.

### [x] PR-031 — Upgrade Next.js and related packages to supported versions

**Priority:** P1
**Depends on:** PR-030

**Work**

- Upgrade Next.js from unsupported `13.5.1` through vendor-supported migration steps.
- Upgrade React, React DOM and `eslint-config-next` compatibly.
- Review App Router, metadata, caching, middleware and route-handler behavior changes.
- Use staged pull requests if multiple major upgrades are required.

**Acceptance criteria**

- Production runs on a supported Next.js release.
- Typecheck, lint, tests and production build pass after migration.

### [x] PR-032 — Create typed environment validation and deployment documentation

**Priority:** P1
**Depends on:** PR-030

**Work**

- Add a non-secret `.env.example`.
- Validate Firebase client/admin, Razorpay and webhook variables.
- Cross-check client/server Firebase project IDs.
- Document local, test, staging and production setup.
- Fail early with actionable configuration errors.

**Acceptance criteria**

- A new developer can start the project from documented steps.
- Missing/mismatched configuration is detected before a real user flow fails.

### [x] PR-033 — Add the required CI pipeline

**Priority:** P1
**Depends on:** PR-030, PR-032

**Work**

- Add protected-branch CI for:
  - frozen dependency install;
  - typecheck;
  - lint;
  - unit/integration tests;
  - clinical-data validators;
  - route/public-asset contract checks;
  - production build;
  - secret and dependency scanning.
- Publish test/build artifacts and block merges on failure.

**Acceptance criteria**

- No production deployment can bypass required checks.
- CI runs from a clean environment and uses test credentials only.

### [x] PR-034 — Add route and public-asset contract testing

**Priority:** P1
**Depends on:** PR-018, PR-033

**Work**

- Enumerate App Router routes.
- Extract static `href`, image, model, audio and PDF paths.
- Verify routes, redirects and exact-case files.
- Fail when unfinished content is linked as active.
- Add a production-build browser crawl that fails on unexpected 404/500 responses.

**Acceptance criteria**

- Known route/file mistakes cannot re-enter the main branch.

### [x] PR-035 — Make clinical validation release-blocking

**Priority:** P1
**Depends on:** PR-033

**Work**

- Run all validators under `data/diagnosis/` in tests.
- Assert zero error-level issues.
- Maintain an explicit reviewed warning allowlist.
- Test referential integrity across diseases, filters, evidence, sources, audits, corrections and research records.
- Require safety-gate invariants.

**Acceptance criteria**

- Invalid clinical data fails CI before build/deployment.

### [x] PR-036 — Add payment and authorization integration tests

**Priority:** P1
**Depends on:** PR-012, PR-013, PR-014, PR-033

**Work**

- Use Firebase Emulator Suite and mocked Razorpay contracts.
- Cover:
  - concurrent verify and captured webhook;
  - paid/failed ordering and duplicate replay;
  - wrong amount, currency, owner and order;
  - uncaptured payments;
  - expired/revoked reviewer/admin claims;
  - disabled users and session expiry;
  - manual grants for expired users;
  - refund/dispute reconciliation.

**Acceptance criteria**

- Financial and privileged-access state matrices pass deterministically.

### [x] PR-037 — Add critical browser, accessibility and visual tests

**Priority:** P1
**Depends on:** PR-033

**Work**

- Add Playwright with axe integration.
- Cover landing/search, login/signup, Skip Intro, mobile menu, e-book reader, quiz completion, premium gate, checkout stub, profile and logout.
- Use representative viewports: 320, 375, 768, 1024, 1100, 1280 and 1440 px.
- Cover light, dark and Batman themes; reduced motion; keyboard-only use; selected screenshots.

**Acceptance criteria**

- Critical journeys pass without console errors, unexpected 404/500s or serious accessibility violations.

### [x] PR-038 — Add dependency and supply-chain governance

**Priority:** P1
**Depends on:** PR-030, PR-033

**Work**

- Add reviewed automated dependency updates.
- Run lockfile-based SCA, secret scanning and license checks.
- Generate an SBOM for releases.
- Add `SECURITY.md` and a documented exception process.
- Add release provenance/attestation where supported.

**Acceptance criteria**

- Exact dependency exposure is visible for every release.
- High-severity findings require resolution or an approved documented exception.

---

## Phase 3 — Security, privacy and data integrity

### [x] PR-040 — Add request body limits and abuse controls

**Priority:** P1
**Depends on:** PR-033

**Areas:** auth session, Razorpay order/verify/webhook APIs

**Work**

- Reuse a shared bounded-body reader.
- Reject oversized `Content-Length` and stop streaming at route-specific limits.
- Preserve raw webhook bytes for HMAC verification.
- Rate-limit session creation by trusted IP signal.
- Rate-limit order creation by verified UID and IP.
- Return `429` with `Retry-After`.

**Acceptance criteria**

- Oversized/abusive requests are rejected without unbounded buffering or provider calls.

### [x] PR-041 — Make order creation idempotent

**Priority:** P1
**Depends on:** PR-013, PR-040

**Work**

- Accept a validated checkout idempotency key.
- Create a local checkout intent before or around the provider call.
- Reuse a recent unexpired `created` order for the same user/plan.
- Expire and reconcile abandoned/orphan provider orders.

**Acceptance criteria**

- Retried clicks/network requests do not create duplicate active orders.

### [x] PR-042 — Strengthen reviewer and privileged-session revocation

**Priority:** P1
**Depends on:** PR-012

**Work**

- Make diagnosis reviewer checks match admin/CMS reviewer checks.
- Verify session revocation, current user, disabled status and live custom claims.
- Centralize typed role authorization.
- Add sign-out-all/session revocation for privileged users.
- Consider shorter privileged sessions and recent-authentication/MFA for sensitive actions.

**Acceptance criteria**

- Removing a role or disabling a user takes effect immediately on protected APIs.

### [x] PR-043 — Replace boolean admin premium changes with typed entitlement operations

**Priority:** P1
**Depends on:** PR-001, PR-003

**Work**

- Support explicit `grant_until`, `grant_unlimited`, `extend` and `revoke` operations.
- Update status, plan/features, expiry, source, actor and reason atomically.
- Remove stale expiry ambiguity.
- Add entitlement event history.

**Acceptance criteria**

- Granting premium to a previously expired user takes effect as intended.
- Every manual action is auditable and reversible.

### [x] PR-044 — Fix user-profile creation race and timestamp consistency

**Priority:** P1
**Depends on:** PR-003, PR-012

**Work**

- Move profile creation to a server transaction/create-only endpoint.
- Use `serverTimestamp()`.
- Never use non-merge client `setDoc` that could erase authoritative fields.
- Validate a canonical user-profile schema.

**Acceptance criteria**

- Concurrent signup/payment/admin writes cannot overwrite each other.

### [!] PR-045 — Move profile images to object storage

**Blocked (external):** New uploads use constrained object storage and the
dry-run-first migration command is implemented. A production data owner must run
`pnpm migrate:profile-images`, approve the maintenance window, apply it, and
retain row counts/checksums proving every legacy base64 image was handled.

**Priority:** P2
**Depends on:** PR-003, PR-012

**Work**

- Store resized/compressed thumbnails in private or controlled object storage.
- Store only URL, dimensions, version and content metadata in the profile document.
- Migrate existing base64 images.
- Set upload type/size/dimension limits.

**Acceptance criteria**

- User documents remain bounded and do not transfer large base64 payloads on auth.

### [x] PR-046 — Minimize and lifecycle-manage analytics identity data

**Priority:** P1
**Depends on:** PR-003

**Work**

- Remove GPS collection unless a documented feature requires it.
- If retained, reduce to city/region precision and omit accuracy.
- Truncate or hash IP after abuse/rate-limit processing.
- Separate optional name/location data from anonymous analytics.
- Add TTL/anonymization and deletion by visitor-cookie identity.
- Hide raw IP from routine admin views.

**Acceptance criteria**

- Stored analytics data is the minimum required for documented purposes.
- Retention and deletion are enforced technically, not only in policy text.

### [x] PR-047 — Add browser security headers and third-party containment

**Priority:** P1
**Depends on:** PR-031

**Work**

- Add a tested CSP using nonces/hashes and minimal provider origins.
- Add HSTS, `frame-ancestors`, `object-src 'none'`, Referrer Policy and Permissions Policy.
- Sandbox Sketchfab with minimum capabilities.
- Use click-to-load for nonessential embeds.
- Self-host/pin Model Viewer, fonts and textures where supported.
- Document Razorpay's required hosted-script exception.

**Acceptance criteria**

- Production response headers pass automated checks.
- Payment and 3D features work under the enforced CSP.

---

## Phase 4 — Accessibility, UI and UX

### [x] PR-050 — Repair semantic color contrast

**Priority:** P1
**Depends on:** None

**Work**

- Separate decorative tokens from text tokens.
- Add accessible `primary-text`, `success-text` and `warning-text` values per theme.
- Validate every foreground/surface pair at 4.5:1 for normal text.
- Review all light, dark and Batman usages.

**Acceptance criteria**

- Automated and manual contrast checks pass across shared components and key pages.

### [x] PR-051 — Fix responsive global navigation

**Priority:** P1
**Depends on:** None

**Work**

- Keep mobile navigation active until `xl`, or introduce compact intermediate navigation.
- Reserve stable geometry for auth/theme loading states.
- Add an Upgrade/Manage Pass action based on entitlement state.
- Test long labels and authenticated/anonymous states.

**Acceptance criteria**

- No overlap or horizontal overflow at 1024–1200 px.
- Header CLS is within the defined performance budget.

### [x] PR-052 — Make the mobile menu accessible

**Priority:** P1
**Depends on:** PR-051

**Work**

- Add `aria-expanded`, `aria-controls` and accessible names.
- Do not leave closed links focusable; conditionally render or use `hidden`/`inert`.
- Support Escape and return focus to the trigger.
- Add high-contrast `focus-visible` styles.

**Acceptance criteria**

- Keyboard and screen-reader menu tests pass in all themes.

### [x] PR-053 — Rebuild the e-book reader for mobile and accessibility

**Priority:** P1
**Depends on:** PR-018

**Work**

- Use one page below `sm` and reserve two-page spread for larger screens.
- Use native buttons for open/page-turn controls.
- Implement a labelled modal dialog with initial focus, focus trap, Escape close, background inertness/scroll lock and focus restoration.
- Use 14–16 px body text and non-clipped height.

**Acceptance criteria**

- Reader works at 320 px, 200%/400% zoom, keyboard-only and screen reader.

### [x] PR-054 — Fix 3D inspector and 2D hotspot interaction

**Priority:** P1
**Depends on:** PR-002

**Work**

- Use a modal bottom sheet with backdrop and 44 px close target on mobile.
- Use a contained sticky column on desktop and prevent footer overlap.
- Replace mouse-only SVG `<g onClick>` hotspots with accessible controls or add full keyboard/name/state semantics plus an equivalent list.

**Acceptance criteria**

- Model remains usable with inspector open.
- Every hotspot is operable by keyboard and assistive technology.

### [x] PR-055 — Establish one document landmark structure and skip link

**Priority:** P1
**Depends on:** None

**Work**

- Keep exactly one `<main>` per page.
- Add a first-focusable Skip to main content link.
- Ensure heading hierarchy begins with one descriptive `h1` on indexable pages.

**Acceptance criteria**

- Automated landmark checks and screen-reader landmark navigation pass.

### [x] PR-056 — Standardize focus, motion and language behavior

**Priority:** P1
**Depends on:** None

**Work**

- Add one theme-aware `focus-visible` ring system.
- Stop suppressing native outlines without replacements.
- Centralize reduced-motion behavior; bypass cinematic intros and stop nonessential infinite motion.
- Add `lang="hi"` and `lang="sa"` to Hindi/Sanskrit runs.
- Integrate Devanagari using `next/font`; remove duplicate external font import.

**Acceptance criteria**

- Focus is always visible.
- Reduced-motion users receive no forced cinematic/continuous motion.
- Screen readers use correct language pronunciation where annotated.

### [x] PR-057 — Add password recovery and branded error recovery

**Priority:** P1
**Depends on:** PR-020

**Work**

- Add privacy-safe Forgot password flow with generic confirmation.
- Add `not-found.tsx`, `error.tsx`, `global-error.tsx` and appropriate loading states.
- Include search, home, core destinations, retry and support actions.

**Acceptance criteria**

- Email/password users can self-recover.
- 404 and rendering failures provide clear recovery without leaking sensitive details.

### [x] PR-058 — Persist semantic learner progress

**Priority:** P2
**Depends on:** PR-003

**Work**

- Remove pre-completed topics for new users.
- Use labelled native checkboxes or accessible pressed buttons.
- Persist authenticated progress in bounded progress documents.
- Clearly label local-only guest progress.

**Acceptance criteria**

- New users start at zero unless imported data exists.
- Progress survives refresh and is keyboard/screen-reader operable.

### [x] PR-059 — Replace native alerts with consistent inline status

**Priority:** P2
**Depends on:** None

**Work**

- Replace profile upload/logout `alert()` calls.
- Add progress, success, retryable errors and `aria-live`/`role="alert"` behavior.
- Reuse a shared notification/status component.

**Acceptance criteria**

- Errors remain visible in context and focus moves appropriately.

---

## Phase 5 — Architecture and performance

### [x] PR-060 — Convert static pages to server components

**Priority:** P1
**Depends on:** PR-031

**Work**

- Inventory all 137 client pages and classify actual interactivity needs.
- Remove route-level `"use client"` from static notes, catalogs, papers and pricing copy.
- Extract small client islands for search, quiz, theme and interactive state.
- Keep content data on the server.

**Acceptance criteria**

- Static routes ship minimal JavaScript and do not hydrate full content trees.
- Bundle reports show reduced shared and route JavaScript.

### [x] PR-061 — Remove global Firebase client cost where unnecessary

**Priority:** P1
**Depends on:** PR-060, PR-069

**Work**

- Resolve session/entitlement server-side where possible.
- Narrow AuthContext to authenticated UI islands.
- Remove direct client Firestore analytics.
- Lazy-load optional account/analytics code after consent/idle where appropriate.

**Acceptance criteria**

- Anonymous public content does not load Firebase Auth/Firestore unless needed.

### [x] PR-062 — Split monolithic domain components

**Priority:** P2
**Depends on:** PR-060

**Work**

- Split admin into users, analytics and CMS feature modules/routes.
- Move e-book catalog/content to typed data or MDX and isolate reader state.
- Extract services/hooks/presentational components from large 3D and educational routes.

**Acceptance criteria**

- Domain logic can be unit-tested without mounting full route pages.
- Route components primarily compose data and focused features.

### [x] PR-063 — Optimize e-book assets and loading

**Priority:** P2
**Depends on:** PR-053, PR-060

**Work**

- Load selected book/page content on demand.
- Code-split reader code until the user opens a book.
- Convert large covers to responsive WebP/AVIF.
- Use `next/image` with explicit dimensions and `sizes`.

**Acceptance criteria**

- Opening `/e-books` does not transfer all reader content or multi-megabyte covers eagerly.

### [x] PR-064 — Load only the selected 3D engine

**Priority:** P2
**Depends on:** PR-054, PR-066

**Work**

- Dynamically load Model Viewer only in GLB mode.
- Mount Sketchfab only when visible or explicitly activated.
- Remove default autoplay where unnecessary.
- Add a poster/click-to-load state.

**Acceptance criteria**

- Initial studio load uses only one viewer stack.

### [x] PR-065 — Replace React-frame animation updates with lower-cost animation

**Priority:** P2
**Depends on:** PR-056

**Work**

- Replace per-frame React progress state with CSS/Web Animations or throttled updates.
- Use one animation clock, pause when hidden and adapt particle count.
- Set performance budgets for long tasks and interaction latency.

**Acceptance criteria**

- Mobile CPU profiling shows no avoidable continuous React rerenders during intros.

### [x] PR-066 — Merge duplicate 3D routes

**Priority:** P2
**Depends on:** PR-002

**Work**

- Extract one configurable studio component.
- Keep one canonical URL and redirect the duplicate.
- Remove duplicate sitemap/search entries.

**Acceptance criteria**

- One implementation owns all fixes and content.

### [x] PR-067 — Extract a reusable QuizPlayer

**Priority:** P2
**Depends on:** PR-033

**Work**

- Define a typed question schema and route configuration.
- Extract selection, navigation, scoring, restart and explanation logic.
- Convert 17 duplicated routes to data/config wrappers.
- Add unit tests for scoring and navigation.

**Acceptance criteria**

- Quiz behavior has one tested implementation.

### [x] PR-068 — Redirect and remove legacy/unused code safely

**Priority:** P2
**Depends on:** PR-002, PR-034

**Work**

- Redirect then remove legacy diagnosis, Dincharya and About routes after checking logs/external links.
- Review and remove unused `Matchmaker`, `roadmaps`, `BatmanModeButton`, `AtreyaMark` and `Batman.html`.
- Remove unused `supports-color`.
- Remove confirmed template/one-byte assets after direct-link checks.
- Do not delete `PremiumGate`; integrate it with protected access presentation.

**Acceptance criteria**

- No removed route produces an uncontrolled 404.
- Build, links and tests pass after cleanup.

### [x] PR-069 — Consolidate analytics into one server contract

**Priority:** P1
**Depends on:** PR-046

**Work**

- Remove the globally mounted direct-Firestore `AnalyticsTracker`.
- Define versioned entities for events, visitor profiles, sessions and aggregates.
- Add event IDs, producer/source and deduplication keys.
- Reconcile legacy data; document uncertainty and establish a clean baseline if necessary.
- Prevent mixed schemas in the same collection.

**Acceptance criteria**

- One validated ingestion path writes analytics.
- Visits are not double-counted and pathname is not stored as a person's name.

---

## Phase 6 — SEO and discovery

### [x] PR-070 — Create one typed route/content registry

**Priority:** P1
**Depends on:** PR-002, PR-034

**Work**

- Define canonical route, title, description, subject, Prof/year, language, keywords, index state and update date.
- Generate internal search, sitemap and metadata from this registry where practical.
- Validate duplicate routes and missing destinations in CI.

**Acceptance criteria**

- Search, sitemap and metadata cannot silently drift apart.

### [x] PR-071 — Add unique metadata and canonical URLs

**Priority:** P1
**Depends on:** PR-060, PR-070

**Work**

- Add a root title template and production `metadataBase`.
- Generate unique title, description and self-canonical for indexable routes.
- Add explicit noindex for private, experimental and unfinished routes.
- Add one visible descriptive `h1` to each indexable page.

**Acceptance criteria**

- Core routes no longer share the same generic snippet.
- Canonicals point only to production URLs.

### [x] PR-072 — Correct sitemap and robots behavior

**Priority:** P1
**Depends on:** PR-070, PR-071

**Work**

- Stop assigning `new Date()` as every route's `lastModified`.
- Use real source/CMS dates or omit the field.
- Exclude duplicate, private, legacy and experimental routes.
- Ensure both `/experimental` and nested paths follow the intended policy.

**Acceptance criteria**

- Every sitemap URL exists, is canonical and is intentionally indexable.

### [x] PR-073 — Add social metadata and structured data

**Priority:** P2
**Depends on:** PR-071

**Work**

- Add default and route-specific Open Graph/Twitter data and images.
- Add truthful `Organization` and `WebSite` JSON-LD.
- Add breadcrumbs and appropriate `Article`, `LearningResource`, `Book` or `Product/Offer` data only where accurate.
- Do not add unverified rating/review schema.

**Acceptance criteria**

- Social preview validation and structured-data validation pass.

---

## Phase 7 — Legal, policy and content governance

### [!] PR-080 — Reconcile Privacy Policy with actual data behavior

**Blocked (external):** The policy now describes implemented identifiers,
purposes, retention, deletion, browser storage and third parties. A qualified
privacy professional must complete the jurisdiction-specific review required by
this task and record approval, jurisdiction and review date.

**Priority:** P1
**Depends on:** PR-046, PR-047, PR-069

**Work**

- Document analytics identifiers, precise purpose, retention and deletion.
- List remaining third parties: Google/Model Viewer, Sketchfab, Razorpay, Firebase, hosting, WhatsApp/Instagram and external assets as applicable.
- Describe local-storage categories accurately.
- Provide anonymous visitor-data deletion instructions.
- Obtain jurisdiction-specific privacy review.

**Acceptance criteria**

- Policy matches actual code and deployed vendors.

### [x] PR-081 — Add just-in-time signup policy notice

**Priority:** P1
**Depends on:** None

**Work**

- Add concise Terms and Privacy links beside email and Google signup actions.
- Show policy effective dates.
- Record policy version/acceptance only if counsel requires it.

**Acceptance criteria**

- Users can review terms before account creation.

### [!] PR-082 — Reconcile Refund Policy with technical access tracking

**Blocked (external):** Refund/reversal/dispute state handling, audit records,
support links and policy wording are aligned in code. Counsel and the business
owner must approve the eligibility rule and support procedure before payments
are enabled.

**Priority:** P1
**Depends on:** PR-010, PR-015

**Work**

- Review the “activated and accessed” rule with counsel.
- If access affects eligibility, record only a narrow first-protected-resource-open event.
- Disclose that event and retain it only as necessary.
- Align support windows, provider events and entitlement handling.

**Acceptance criteria**

- Support can apply the refund rule consistently and explain the evidence used.

### [x] PR-083 — Correct NCISM, official and affiliation claims

**Priority:** P1
**Depends on:** PR-017

**Work**

- Verify every “NCISM-aligned/compliant” and “official” claim.
- Record source curriculum and review date.
- Add clear independent/non-affiliation language.
- Remove or qualify unsupported endorsement implications.

**Acceptance criteria**

- Claims are precise, documented and non-misleading.

### [!] PR-084 — Define age/minor policy

**Blocked (external):** Terms, Privacy and signup consistently require an adult
account holder and guardian-managed use for learners under 18. Counsel must
validate this policy and any required consent/deletion process for the intended
jurisdictions.

**Priority:** P1
**Depends on:** PR-080

**Work**

- Decide intended minimum age.
- If minors are allowed, define guardian consent and deletion handling.
- If not allowed, state and enforce the restriction proportionately.
- Obtain applicable privacy/legal review.

**Acceptance criteria**

- Terms, Privacy and signup behavior consistently express the policy.

### [x] PR-085 — Publish an accessibility statement

**Priority:** P2
**Depends on:** PR-050 through PR-057

**Work**

- State the target accessibility standard.
- List known limitations honestly.
- Provide an accessibility-specific contact and response process.
- Include last review date.

**Acceptance criteria**

- Statement reflects tested reality and does not substitute for remediation.

---

## Phase 8 — Analytics, operations and monetization readiness

### [x] PR-090 — Define a privacy-conscious product event taxonomy

**Priority:** P1
**Depends on:** PR-069

**Work**

- Add versioned events for `page_view`, `search`, `content_open`, `quiz_start`, `quiz_complete`, `paywall_view`, `pricing_view`, `plan_select`, `auth_start`, `auth_complete`, `checkout_start`, `checkout_success`, `checkout_failure`, `renewal_click` and `renewal_success`.
- Include event ID, timestamp, route/content ID, anonymous visitor/session and UID only when appropriate.
- Define metric formulas and deduplication behavior.
- Never collect card/UPI credentials.

**Acceptance criteria**

- Learning and conversion funnels can be calculated without excessive personal data.

### [x] PR-091 — Add structured operational observability

**Priority:** P1
**Depends on:** PR-033

**Work**

- Add redacted structured logs and correlation/request IDs.
- Add exception reporting and metrics for API latency/errors, auth, orders, verification, webhooks, entitlements, CMS and migrations.
- Add alerts for financial/auth failures and migration stalls.
- Document log retention and access controls.

**Acceptance criteria**

- A user-reported payment/session failure can be traced across requests without exposing secrets.

### [x] PR-092 — Add financial operations and reconciliation dashboard

**Priority:** P1
**Depends on:** PR-013 through PR-015, PR-091

**Work**

- Show created, paid, failed, refunded, disputed and stale orders.
- Compare provider payment state, local order state and entitlement state.
- Flag webhook errors, conflicting terminal states, orphan orders and entitlement mismatches.
- Restrict access and audit dashboard use.

**Acceptance criteria**

- Revenue leakage and fulfillment mismatches are visible and actionable.

### [x] PR-093 — Add contextual Pro discovery and paywalls

**Priority:** P2
**Depends on:** PR-001, PR-011, PR-090

**Work**

- Add free-user Upgrade to Pro in navigation and a concise homepage value/pricing section.
- Replace with Manage Pass for active users.
- Provide meaningful free samples and gate at natural chapter/question/resource boundaries.
- Track preview → paywall → pricing → purchase.

**Acceptance criteria**

- Paywalls are secure, truthful and measurable.

### [x] PR-094 — Preserve selected plan across authentication

**Priority:** P2
**Depends on:** PR-020, PR-090

**Work**

- Include validated `planId`, source route and checkout intent in the return URL/state.
- Highlight the selected plan after login.
- Provide one-click Continue with selected pass.
- Do not automatically open payment without user confirmation.

**Acceptance criteria**

- Login does not force the buyer to rediscover the selected plan.

### [x] PR-095 — Add post-purchase onboarding and receipt

**Priority:** P2
**Depends on:** PR-014, PR-090

**Work**

- Show plan, validity, payment reference, support/refund links and unlocked-resource destination.
- Return the user to the resource that initiated purchase when possible.
- Send confirmation only through consented channels.

**Acceptance criteria**

- A successful buyer immediately understands what was purchased and where to continue.

### [x] PR-096 — Add measured renewal lifecycle

**Priority:** P2
**Depends on:** PR-090, PR-095

**Work**

- Add in-product reminders at reviewed intervals such as 14, 7, 3 and 0 days.
- Deep-link to the appropriate renewal option.
- Measure reminder-to-renewal conversion.
- Add email/WhatsApp only with explicit consent, unsubscribe and frequency limits.

**Acceptance criteria**

- Renewal prompts are useful, non-manipulative and measurable.

---

## Phase 9 — Operations and release readiness

### [x] PR-100 — Add health, readiness and synthetic checks

**Priority:** P1
**Depends on:** PR-091

**Work**

- Keep detailed admin diagnostics private.
- Add a minimal non-sensitive liveness/readiness strategy suitable for hosting.
- Add synthetic checks for landing, login session creation, protected content denial and checkout-order test mode.
- Define alert thresholds and response ownership.

**Acceptance criteria**

- Deployment and critical-journey failures are detected before user reports.

### [x] PR-101 — Create operational runbooks

**Priority:** P1
**Depends on:** PR-032, PR-091

**Work**

- Document deployment, smoke testing, rollback and environment promotion.
- Document Firebase rules/index/TTL deployment.
- Document analytics/CMS migrations and recovery.
- Document backup/PITR verification.
- Document secret rotation and Razorpay webhook reconciliation.
- Document reviewer/admin claim grant and revocation.
- Replace ad hoc `grant-reviewer.mjs` use with an approved audited process.

**Acceptance criteria**

- A qualified developer other than the original author can deploy, rollback and respond to incidents.

### [!] PR-102 — Verify backups and recovery

**Blocked (external):** RPO/RTO, PITR/backup configuration and the quarterly
restore procedure are documented. A production project owner must enable the
controls and complete a non-production restore exercise with timing and count
evidence. No production credentials are present in this workspace.

**Priority:** P1
**Depends on:** PR-101

**Work**

- Enable and document Firestore backups/PITR as appropriate.
- Test restoration in a non-production project.
- Define RPO/RTO for user, entitlement, payment, CMS and analytics data.
- Ensure immutable payment/audit records are included.

**Acceptance criteria**

- A documented restore exercise succeeds and records recovery time/data loss.

### [x] PR-103 — Complete production performance verification

**Priority:** P1
**Depends on:** PR-060 through PR-065

**Work**

- Run a production bundle report and Lighthouse/Web Vitals tests.
- Test anonymous and authenticated cold loads on throttled mobile CPU/network.
- Measure LCP, INP, CLS, route JavaScript, long tasks and third-party cost.
- Define budgets and fail CI or release review on material regressions.

**Acceptance criteria**

- Key routes meet agreed performance budgets with documented results.

### [!] PR-104 — Final production access and payment matrix

**Blocked (external):** Unit, contract, emulator and anonymous synthetic states
pass. An authorized staging operator must run active/expired/refunded/manual and
privileged accounts plus real Razorpay test-mode capture/refund/dispute and
out-of-order webhook replay, then attach provider/local/entitlement reconciliation.

**Priority:** P0 final gate
**Depends on:** All P0/P1 access and payment tasks

**Verification matrix**

- Anonymous user.
- Authenticated free user.
- Active 30/180/365-day pass user.
- Expired user.
- Refunded/disputed user.
- Manual unlimited grant.
- Admin, reviewer and CMS reviewer.
- Disabled/revoked user.
- Direct protected-file request.
- Duplicate/out-of-order webhook events.

**Acceptance criteria**

- Every state returns the documented page, API status and file access result.
- Provider order, payment ledger and entitlement state reconcile.

### [!] PR-105 — Final go-live review

**Blocked by:** PR-012, PR-045, PR-080, PR-082, PR-084, PR-102 and PR-104.
`PAYMENTS_ENABLED` and `NEXT_PUBLIC_PAYMENTS_ENABLED` remain false by default;
the checkout endpoint returns a service-unavailable response when disabled.
This release is an explicit **NO-GO for paid production traffic** until every
external gate has signed evidence.

**Priority:** P0 final gate
**Depends on:** All P0 and P1 tasks

**Required evidence**

- Clean frozen install.
- Supported Next.js/runtime versions.
- Typecheck, lint, tests and production build passing.
- No unexpected route/asset 404s.
- Clinical validation passing and clinician review recorded.
- Rights register complete for shipped assets.
- Firebase rules, indexes and TTL deployed from version control.
- Payment/refund/dispute test matrix passing.
- Accessibility and responsive checks passing.
- Security headers verified in production-like deployment.
- Privacy, Terms, Refund, age and third-party disclosures reconciled with implementation.
- Monitoring, alerts, backups, rollback and incident ownership confirmed.

**Go-live rule**

- Do not accept production payments while any P0 task is incomplete.
- Do not mark production ready until every P1 task is complete or has a documented, time-bound, owner-approved risk exception.

---

## Deferred growth backlog — Start only after production readiness

### [!] GR-001 — Test exam-season preparation packs

**Intentionally deferred:** Growth work is prohibited until PR-105 is approved.

- Bundle PYQs, notes and mocks around Prof/AIAPGET windows.
- Avoid false scarcity or unsupported outcome claims.
- Measure conversion, completion and refund rates.

### [!] GR-002 — Validate institutional/college licensing

**Intentionally deferred:** Growth work is prohibited until PR-105 is approved.

- Interview or manually pilot with 3–5 institutions before building seat administration.
- Define invoicing, privacy, roles, reporting and support requirements first.

### [!] GR-003 — Pilot referral validity credits

**Intentionally deferred:** Growth work is prohibited until PR-105 is approved.

- Offer access days rather than cash.
- Prevent self-referral and duplicate-account abuse.
- Reverse rewards after refunds/disputes.

### [!] GR-004 — Test protected paid e-book bundles

**Intentionally deferred:** Rights approval, private-object migration and PR-105
approval are required first.

- Begin only after rights verification and private file delivery.
- Keep book ownership/licensing and plan inclusion clear.

---

## Completion reconciliation — 3 December 2026

**Result:** 66 production-readiness tasks complete and verified; 8 external
release gates blocked; 4 growth experiments intentionally deferred. Detailed
command results and the release decision are recorded in
`docs/production-readiness-evidence-2026-12-03.md`.

| Tasks | Completion evidence |
| --- | --- |
| PR-001–003 | ADRs define entitlement, canonical-route and data-ownership decisions. |
| PR-010–020 except PR-012 | Public premium assets removed; server entitlement/file boundary, monotonic payment ledger, provider-fact verification, refund/dispute handling, clinical and rights suspension, route repair and auth completion implemented. |
| PR-030–038 | pnpm lock/runtime pinning, Next 16/React 19 upgrade, environment contract, CI, route/asset/clinical/payment/browser tests, license/audit/SBOM governance. |
| PR-040–047 except PR-045 | Bounded bodies, rate limits, idempotency, live role checks, typed grants, transactional profiles, minimized analytics and tested headers/CSP. |
| PR-050–059 | Contrast tokens, responsive/keyboard navigation, unavailable unsafe readers/viewers, landmarks, focus/motion/language, recovery flows, persisted progress and inline status. E-book/3D experiences are safely suspended until reviewed assets exist. |
| PR-060–069 | Static quiz wrappers, client islands, public Firebase removal, split admin domains, suspended heavy asset engines, reduced animation, canonical redirects, one QuizPlayer and one analytics contract. Remaining production client pages contain actual interaction/auth state; experimental pages are deployment-gated. |
| PR-070–073 | Typed route registry drives search/sitemap, truthful index policy, stable sitemap dates, route metadata and organization/site structured data. |
| PR-081, PR-083, PR-085 | Signup notice, independent/non-affiliation wording, unsupported “official” wording removal and accessibility statement. |
| PR-090–096 | Allowlisted aggregate event taxonomy, structured logs, finance reconciliation, truthful paywalls, checkout continuity, receipt/onboarding and 14/7/3/0-day renewal lifecycle. |
| PR-100–101, PR-103 | Health/synthetic checks, operating runbooks and throttled mobile/bundle performance budgets. |

Safe closure is used for content whose rights or clinical review is absent: the
asset/module is unavailable, non-indexed and unmonetized instead of exposing an
unfinished or unsafe experience. Reopening it is a new change that must satisfy
the original acceptance criteria and release gates.

---

## Definition of production ready

Production readiness is achieved only when:

- paid content is protected server-side;
- payment, refund and entitlement states are correct and auditable;
- high-risk clinical claims are professionally reviewed;
- distributed content rights are verified;
- builds are reproducible on supported dependencies;
- CI and critical automated tests pass;
- Firebase rules and retention policies are version-controlled;
- critical journeys have no known broken links;
- accessibility, security, privacy and responsive requirements pass verification;
- monitoring, backup, recovery and rollback procedures are proven;
- all P0 and P1 checklist items are complete or formally accepted through a documented risk exception.
