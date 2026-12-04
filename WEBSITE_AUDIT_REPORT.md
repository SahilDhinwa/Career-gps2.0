# ATREYA Med Website Audit Report

**Repository:** `SahilDhinwa/Career-gps2.0`
**Commit reviewed:** `e1241f8` (`main`)
**Audit date:** 2 December 2026
**Audit method:** four parallel review tracks: UI, UX, unnecessary complexity, and monetization

## Executive summary

The site has a strong amount of educational content, a thoughtful medical-safety presentation in the Diagnosis Hub, transparent pricing, and a solid foundation of shared theme/authentication components. However, it is not ready to rely on paid access or to present every advertised study path as production-ready.

The most urgent issue is revenue protection: the premium gate exists but is never used, and paid PDFs are served directly from `public/`. Anyone with a URL can access them without authentication. The plan model also markets different feature sets while the application grants only one undifferentiated `isPremium` entitlement.

The largest user-facing defects are a post-authentication intro that cannot actually be skipped, active-looking BAMS pillar cards that lead to 404 pages, two broken e-book PDF links, low-contrast semantic colors used across the site, and a desktop navigation row that is likely to overflow between 1024 px and 1200 px.

### Priority snapshot

| Priority | Work | Why it comes first |
|---|---|---|
| P0 | Protect premium routes and files server-side | Current paid content can be accessed without paying |
| P0 | Fix login/signup completion and Skip Intro | Every successful authentication can be blocked for about 10 seconds |
| P0 | Remove or disable broken study and e-book links | Primary product promises currently lead to 404s |
| P1 | Decide whether plans differ by features or only duration | Current pricing claims cannot be enforced by the entitlement model |
| P1 | Fix systemic contrast, focus, mobile-menu, and nav-width issues | These affect accessibility and global navigation |
| P1 | Consolidate duplicate analytics | Current data can be inflated and causes unnecessary Firestore writes |
| P1 | Instrument the paid funnel | The site cannot currently measure pricing-to-purchase conversion |
| P2 | Consolidate legacy/duplicate routes and quiz engines | Reduces regression risk and maintenance cost |

## Scope and limitations

- Static review covered **146 page routes**, **15 API routes**, **31 shared components**, payment/authentication code, and approximately **77 MB** of public assets.
- The agents inspected the homepage, navigation, authentication, profile, pricing/checkout, BAMS hubs, MCQs, e-books, Diagnosis Hub, 3D studio, themes, analytics, and legacy/experimental routes.
- `node_modules` and a dependency lockfile are absent, so a production build, browser automation, bundle analysis, authenticated Firebase session, and live Razorpay payment were not run.
- Contrast findings use computed color ratios; overflow and modal behavior are source-backed but should still be verified in browsers.
- Every consolidated claim was checked against the repository. A reported `/short-notes` false positive was excluded because that route does exist.

## 1. UI audit

### UI-01 — High — Desktop navigation is likely to collide at the `lg` breakpoint

**Evidence**

- `components/Navbar.tsx:91` places the logo, navigation, and actions in one non-wrapping row.
- `components/Navbar.tsx:97` exposes five destinations from 1024 px, including three large bordered pills.
- `components/Navbar.tsx:188` adds theme and authentication/profile actions to the same row.
- `components/Logo.tsx:56` expands the wordmark to 205 px from the `sm` breakpoint.

**Impact:** At roughly 1024–1200 px, the fixed content widths can exceed the available space, causing crushed gaps, overlap, or horizontal overflow.

**Recommendation:** Keep the drawer through `lg` and reveal desktop navigation at `xl`, or shorten labels and move secondary items into a **More** menu. Test at 1024, 1100, 1280, and 1440 px.

### UI-02 — High — Core semantic colors fail normal-text contrast

**Evidence**

- Dark `--primary: #165c46` against `#0a0a0a` is approximately **2.50:1** (`app/globals.css:24`).
- Light `--success: #2a9d8f` against `#fbfbf9` is approximately **3.21:1** (`app/globals.css:16`).
- Light `--warning: #d4af37` against white is approximately **2.10:1** (`app/globals.css:17`).
- These colors are used for small text in `app/pricing/page.tsx:102`, `components/Footer.tsx:65`, and `app/page.tsx:777`. Similar semantic text utilities appear more than 200 times.

**Impact:** These combinations miss the 4.5:1 WCAG target for normal text and create a systemic readability problem.

**Recommendation:** Split decorative/fill colors from text colors, such as `--primary-text`, `--success-text`, and `--warning-text`, then validate each supported theme.

### UI-03 — High — The 3D studio inspector can obscure the model and global footer

**Evidence**

- `app/interactive-topics/sketchfab/page.tsx:956` fixes the inspector to the viewport.
- It expands to `92vw` on mobile at line 957.
- The studio reserves right padding only at `md` (`:674`), while the inspector exists at every breakpoint.
- The global footer is always rendered (`app/layout.tsx:75`).

**Impact:** The open inspector nearly covers the mobile model and can remain on top of the footer after the studio has scrolled away.

**Recommendation:** Use a true modal bottom sheet with backdrop, focus management, and a minimum 44 px close target on mobile. Contain it in a sticky studio grid on desktop or hide it when the studio leaves the viewport.

### UI-04 — Medium — Important labels are too small to read comfortably

**Evidence:** The logo tagline is 6.5 px (`components/Logo.tsx:66`), e-book labels fall to 7–9 px (`app/e-books/page.tsx:776`, `:785`, `:792`), and 3D controls use 9–11 px (`app/interactive-topics/sketchfab/page.tsx:538`, `:559`, `:1002`).

**Recommendation:** Use at least 12 px for secondary labels and 14 px for interactive text. Preserve the visual character with weight, casing, and tracking instead of sub-10 px sizes.

### UI-05 — Medium — Reduced-motion handling is incomplete

**Evidence:** Infinite homepage animations at `app/page.tsx:276` and `:284` are not covered by the limited reduced-motion block at `:292`; cinematic sequences run for 10 seconds and 4.5 seconds at `components/CinematicIntro.tsx:241` and `:500`.

**Recommendation:** Create one shared reduced-motion policy that disables nonessential infinite motion and bypasses cinematic intros when `prefers-reduced-motion: reduce` is active.

### UI-06 — Medium — Prominent controls remove focus indication

**Evidence:** `focus:outline-none` has no equivalent replacement on the Batman toggle (`components/Navbar.tsx:157`), mobile menu (`:255`), and e-book spine buttons (`app/e-books/page.tsx:686`).

**Recommendation:** Standardize a theme-aware `focus-visible` ring with sufficient contrast across buttons, links, inputs, and custom controls.

### UI-07 — Medium — Devanagari typography is imported but not integrated

**Evidence:** Noto Serif Devanagari is imported at `app/globals.css:2`, while the body uses DM Sans (`app/layout.tsx:58`) and the Tailwind body stack contains no Devanagari family (`tailwind.config.ts:20`).

**Impact:** Hindi text relies on device-specific fallback fonts, leading to inconsistent metrics and visual weight.

**Recommendation:** Register a Devanagari family with `next/font` and add it to the body fallback chain or use a dedicated `.font-devanagari` class.

### UI-08 — Medium — Development/testing chrome dominates the landing-page hierarchy

**Evidence:** The hero foregrounds an “Active Development Phase” notice (`app/page.tsx:302`), followed by a full “Student Testing & Feedback Lab” (`:385`), before the core product section begins at `:504`.

**Impact:** First-time visitors are told that the product is unfinished before they understand its value.

**Recommendation:** Reduce the notice to a small dismissible banner and move the testing lab below product value, proof, and pricing, or show it only to beta users.

### UI-09 — Low — The alternate `/dincharya` route breaks theme consistency and disables selection

**Evidence:** `app/dincharya/page.tsx:423` hard-codes a light neumorphic design and applies `select-none` to the full experience.

**Recommendation:** Apply `select-none` only to draggable controls, use shared theme tokens, and merge or redirect this route to the canonical Dinacharya experience.

## 2. UX audit

### UX-01 — High — Post-login and post-signup “Skip Intro” does not complete the flow

**Evidence**

- Login starts a fixed 10-second timer at `app/account/login/page.tsx:164-173`.
- It renders `CinematicIntro` without `onComplete` at `:477-484`.
- Signup repeats the pattern at `app/account/signup/page.tsx:172-182` and `:552-559`.
- `components/CinematicIntro.tsx:38-50` can dismiss/complete only through the optional callback.

**Impact:** Clicking **Skip Intro** or pressing Escape stops audio but does not dismiss the overlay or navigate. Standard mode visually completes earlier, yet the user still waits about 10 seconds after successful authentication.

**Recommendation:** Pass one `onComplete` callback that clears the overlay and calls `router.replace(redirectUrl)`. Remove the independent page timer and consider showing the intro only once or making it opt-in.

### UX-02 — High — “Active” 1st- and 3rd-Prof pillars lead to missing pages

**Evidence:** Both command centers claim “5 Core Pillars Active” (`app/bams-scholar/prof-1/page.tsx:60-63`, `app/bams-scholar/prof-3/page.tsx:60-63`), but their five cards point to nonexistent nested `mcq-practice`, `papers`, `notes`, `short-notes`, and `practical` routes (`prof-1/page.tsx:81-191`, `prof-3/page.tsx:81-191`).

**Impact:** Ten high-prominence study actions lead to 404s while being presented as live.

**Recommendation:** Create the routes, point cards to real shared resources, or disable and label them **Coming soon**. Add static internal-link validation to CI.

### UX-03 — High — Two main e-book PDF actions use nonexistent filenames

**Evidence**

- `app/e-books/page.tsx:66` requests `/The Glass World (1).pdf`, but the file is `public/The Glass World.pdf`.
- `app/e-books/page.tsx:196` requests `/The Invisible Art Of Speaking.pdf`, but the file is `public/The_Invisible_Art_of_Speaking.pdf`.
- These URLs drive the visible actions at `:853-861` and `:905-913`.

**Recommendation:** Correct the URLs and add a repository check that every local asset URL resolves to a real file with exact case and spacing.

### UX-04 — High — Other prominent internal links are broken or misspelled

**Verified examples**

- Global search links the 3D Dravyaguna result to missing `/dravyaguna` (`components/GlobalSearchBar.tsx:61-65`).
- Quiz completion uses `agada-tantra` where the MCQ route is `agad-tantra` (`app/mcq-practice/agad-tantra/university-papers/batch-2021/page.tsx:268-285`, `batch-2022/page.tsx:233-238`).
- The Unspoken Aura CTA links to missing `/scholarships` (`app/the-unspoken-aura/page.tsx:98-102`).
- `app/bams-hub/notes/page.tsx:48` exposes `/notepdfs/charaksamhita2nd.pdf`, which does not exist.
- `app/dinacharya/page.tsx:624` references missing `/dinacharya/vega-tracker`.

**Recommendation:** Centralize route definitions and run an internal-link plus public-asset existence checker in CI.

### UX-05 — Medium — Closed mobile navigation remains keyboard-focusable

**Evidence:** The trigger has no `aria-expanded` or `aria-controls` (`components/Navbar.tsx:253-264`), and the drawer is visually hidden with height/opacity while links remain mounted (`:271-278`). Icon-only preference controls also lack names.

**Recommendation:** Conditionally render or apply `hidden`/`inert`, expose state attributes, support Escape, and return focus to the menu trigger.

### UX-06 — Medium — No password recovery exists

**Evidence:** The account login offers password and Google sign-in but no reset action (`app/account/login/page.tsx:370-466`); no `sendPasswordResetEmail` use or recovery route exists.

**Recommendation:** Add a privacy-safe **Forgot password?** flow with confirmation and resend handling.

### UX-07 — Medium — The syllabus checklist shows fake progress and loses changes

**Evidence:** Two topics are pre-completed for everyone (`app/bams-scholar/page.tsx:19-23`), changes live only in component state (`:31-35`), and the rows are clickable non-semantic `div` elements (`:487-505`).

**Recommendation:** Start empty, use real checkboxes/buttons, and persist progress per user or clearly labeled local/guest storage.

### UX-08 — Medium — Global search is mouse-centric

**Evidence:** `components/GlobalSearchBar.tsx:94-116` lacks a label and combobox state; results at `:134-163` lack listbox semantics, arrow-key selection, Escape behavior, active option state, and result-count announcements.

**Recommendation:** Implement the WAI-ARIA combobox pattern with keyboard navigation and a polite live region.

### UX-09 — Medium — The e-book reader is not a true accessible dialog

**Evidence:** A plain clickable `div` opens the book (`app/e-books/page.tsx:757-760`), while the overlay at `:880-887` has no dialog role, modal state, focus trap, initial focus, or focus restoration.

**Recommendation:** Use buttons for open actions and a proper dialog implementation with Escape close and background scroll locking.

### UX-10 — Medium — Signup omits terms/privacy acknowledgement at the decision point

**Evidence:** `app/account/signup/page.tsx:418-505` creates the account without nearby Terms or Privacy links.

**Recommendation:** Add concise text by the submit button linking directly to both policies.

### UX-11 — Medium — Profile errors use blocking browser alerts

**Evidence:** Logout, image validation, and upload failures use `alert()` in `app/profile/page.tsx:342-429`.

**Recommendation:** Replace alerts with contextual, focus-managed `role="alert"` messages and provide success feedback.

### UX-12 — Low — Experimental work is presented as a primary journey

**Evidence:** Experimental UI is the first search-index item and quick suggestion (`components/GlobalSearchBar.tsx:11-17`, `:74-79`), and temporary development links are placed in the homepage flow (`app/page.tsx:43-64`).

**Recommendation:** Move experiments behind a development/admin flag and prioritize learner jobs such as resume study, notes, MCQs, papers, and diagnosis references.

## 3. Unnecessary complexity and content audit

### UC-01 — High — Two analytics systems overlap and can double-count visits

**Evidence**

- The legacy tracker is globally mounted (`app/layout.tsx:70`) and writes a new Firestore visitor document after route changes (`components/AnalyticsTracker.tsx:11-37`).
- The newer `VisitorTracker` posts to `/api/track-visitor` (`components/VisitorTracker.tsx:132-178`) and appears on BAMS routes.
- The newer server path already implements identity, session deduplication, rate limiting, totals, and daily rollups (`app/api/track-visitor/route.ts:252-501`).

**Impact:** BAMS visits can be recorded twice, analytics use incompatible identifiers, and the old path causes avoidable client Firestore writes.

**Recommendation:** Retire `AnalyticsTracker`. Add page-view and conversion event types to the server analytics path instead.

### UC-02 — High — Three large legacy pages remain publicly routable without product entry points

**Evidence**

- `app/diagnosis-hub-server/page.tsx` — 1,422 lines.
- `app/dincharya/page.tsx` — 997 lines.
- `app/about-later/page.tsx` — 168 lines.
- Each is referenced only by a `robots.ts` exclusion, not by navigation, search, sitemap, or application imports.

**Impact:** Approximately 2,587 lines of old UI remain compiled, deployable, and in need of security/maintenance. `robots.txt` does not prevent direct access.

**Recommendation:** Check access logs/bookmarks, then delete or redirect to `/diagnosis-hub`, the canonical Dinacharya experience, and `/about`.

### UC-03 — High — Two 3D studio routes duplicate about 1,100 lines

**Evidence:** `app/interactive-topics/sketchfab/page.tsx` has 1,177 lines and `terrarium/page.tsx` has 1,141 lines. A file diff found only 42 changed lines. Both are included in the sitemap (`app/sitemap.ts:52-54`).

**Recommendation:** Extract one studio component with a viewer-engine option, choose a canonical URL, and redirect the duplicate.

### UC-04 — Medium — Quiz logic is copied into 17 route files

**Evidence:** Seventeen files define the same `currentQuestion` state and repeat selection, next/previous, scoring, restart, explanation, and navigation logic. Together they total about 5,255 lines. Examples: `app/mcq-practice/dravyaguna/paper-1/full-syllabus/test-4/page.tsx:171-202` and `chapter-wise/chapter-14/page.tsx:171-202`.

**Recommendation:** Extract a typed `QuizPlayer` and question schema; keep each route as data plus title, accent, and back-link configuration.

### UC-05 — Medium — The public design playground is disproportionate to the product

**Evidence:** `app/experimental/` contains 21 routes, about 6,014 lines and 308 KB of source. It is marked by `TEMP_DEV_LINKS`, promoted from the homepage/search, but disallowed in `robots.ts`.

**Recommendation:** Confirm the owner's testing need. Then put it behind a development/admin flag or separate preview deployment and retain only selected production designs.

### UC-06 — Medium — Verified unused Career GPS remnants remain

**Verified with repository-wide consumer searches**

- `components/Matchmaker.tsx` — 232 lines; links to nonexistent `/roadmap/*` pages.
- `lib/roadmaps.ts` — no importers.
- `components/BatmanModeButton.tsx` — unused.
- `components/AtreyaMark.tsx` — unused.
- `Batman.html` — unreferenced standalone file outside `public/`.
- `components/PremiumGate.tsx` — unused, but **do not delete it**; it should be integrated as part of the P0 paid-access fix.

**Recommendation:** Remove the confirmed legacy remnants after a history check. Wire up and strengthen `PremiumGate` rather than treating it as dead code.

### UC-07 — Low — An unused direct dependency is declared

`supports-color` is declared in `package.json:22` but never imported. Remove it from direct dependencies.

### UC-08 — Low — Template, placeholder, and unreferenced public assets remain

Verified candidates include `public/next.svg`, `public/vercel.svg`, `public/batman_mode.svg`, the 1-byte `public/pdfs/papers.pdf`, the 1-byte `public/notepdfs/start.pdf`, and unreferenced `public/1000790.jpg` (~1.1 MB).

Fix the two e-book filename mismatches before cleanup; those PDFs are intended assets, not genuinely obsolete.

## 4. Monetization and revenue audit

### MON-01 — Critical — Premium access is not enforced and paid assets are public

**Evidence**

- Repository-wide search finds `PremiumGate` only in its own definition (`components/PremiumGate.tsx:29`); no paid page imports or uses it.
- Notes and papers link directly to `/notepdfs/*` and `/pdfs/*` (`app/bams-hub/notes/page.tsx:101-115`, `app/bams-hub/papers/page.tsx:124-140`).
- All PDFs are stored under `public/`, so Next.js serves them without authentication.

**Impact:** Users can access or share content URLs without purchasing. A client-only gate would still not protect the underlying files.

**Recommendation:** Move premium files to private object storage, check Firebase identity and entitlement on the server, and issue short-lived signed download URLs. Add server-side route/layout authorization for premium pages. Treat the client gate only as presentation, not security.

### MON-02 — High — Marketed tier differences are not represented by entitlements

**Evidence**

- Pricing advertises progressively larger feature sets (`lib/payments/plans.ts:18-72`).
- Payment activation stores a plan ID but grants one boolean `isPremium` (`lib/payments/razorpay.ts:190-205`).
- The gate checks only `isPremium` (`components/PremiumGate.tsx:36-50`).

**Impact:** A monthly buyer can receive the same application access as an annual buyer even though the annual plan claims additional modules and early access. This creates fulfillment and trust risk.

**Recommendation:** Choose one honest model:

1. **Duration-only passes:** all paid plans have identical features and differ only in validity/value; update copy accordingly.
2. **Tiered entitlements:** define feature keys per plan, enforce them server-side, and show the user's available modules.

Duration-only is simpler and fits the existing architecture.

### MON-03 — High — The paid funnel is not measurable

**Evidence:** `components/AnalyticsTracker.tsx:11-37` records only paths. `components/VisitorTracker.tsx:20` supports only `visit`, `profile`, and `location`. There are no events for pricing impression, plan selection, checkout start, payment success/failure, paywall view, or acquisition source.

**Impact:** The team cannot identify conversion rate, drop-off stage, best-performing plan, revenue by source, or paywall effectiveness.

**Recommendation:** Extend the single server analytics path with privacy-conscious events: `paywall_view`, `pricing_view`, `plan_select`, `checkout_start`, `checkout_success`, `checkout_failure`, and `renewal_click`. Store plan ID, amount, route/source, anonymous visitor ID, and authenticated UID only when appropriate; never store card/UPI details.

### MON-04 — High — Pricing and upgrade entry points are too buried

**Evidence:** The desktop and mobile navbar contain no `/pricing` destination (`components/Navbar.tsx:97-152`, `:278-315`). The homepage's main BAMS actions lead directly to hubs (`app/page.tsx:680-717`) rather than showing a clear free-versus-Pro choice. Pricing links mainly appear in the footer and authenticated profile.

**Impact:** Free visitors can consume/discover content without seeing a clear upgrade path, and the absent paywall removes the most contextual conversion moment.

**Recommendation:** Add a context-aware **Upgrade to Pro** navigation CTA for free users, contextual locked-content previews, and a concise pricing/value block on the homepage. Hide or change it to **Manage pass** for active members.

### MON-05 — High — Refunds and disputes do not update entitlement state

**Evidence:** The webhook handles only `payment.captured`, `order.paid`, and `payment.failed` (`app/api/razorpay/webhook/route.ts:57-93`). It has no refund, reversal, or dispute path.

**Impact:** A refunded or charged-back account can retain access until expiry, and support lacks an entitlement audit trail.

**Recommendation:** Add a payment-event ledger and explicitly handle refund/dispute events according to the published policy. Revoke or shorten access only under a documented rule, with an admin override and customer notification.

### MON-06 — Medium — Authentication loses the selected-plan checkout intent

**Evidence:** An unauthenticated purchase sends every plan to `/account/login?redirect=/pricing` (`components/PremiumPaymentButton.tsx:109-111`). The selected `planId` is not included, and checkout does not resume automatically.

**Impact:** The user must find and select the plan again after login, increasing checkout abandonment.

**Recommendation:** Preserve `planId` and intent in a validated return URL, such as `/pricing?plan=semester&checkout=1`, then highlight the selected plan and offer one-click resume rather than opening payment without confirmation.

### MON-07 — Medium — Post-purchase onboarding stops at a status message

**Evidence:** After verification, the component refreshes user data and shows inline text (`components/PremiumPaymentButton.tsx:184-191`) but does not provide a receipt view, access destination, or guided next step.

**Recommendation:** Add a success route/modal showing plan, validity, payment reference, support link, and **Start studying** / **Open premium vault** actions. Send a transaction confirmation through a reliable server-side channel if customer contact consent and infrastructure exist.

### MON-08 — Medium — Renewal is passive rather than lifecycle-driven

The profile displays remaining days and an early-renewal link (`app/profile/page.tsx:917-969`), which is a good foundation, but there are no in-product expiry banners outside the profile and no consented reminder sequence.

**Recommendation:** Add non-intrusive in-app reminders at 14, 7, 3, and 0 days, deep-linked to the best matching renewal pass. Measure reminder-to-renewal conversion before adding email or WhatsApp automation.

### MON-09 — Medium — Growth features should follow access control, not precede it

After P0/P1 fixes, the best-fit monetization features are:

| Feature | Value | Effort | Recommendation |
|---|---:|---:|---|
| Free preview + contextual paywall | High | Medium | Show the first chapter/questions, then lock at a natural boundary |
| Duration pass comparison and savings | High | Low | Keep one feature set; clearly show ₹/month and savings vs 30-day pass |
| Exam-season packs | High | Medium | Bundle PYQs, revision sheets, and mocks around Prof/AIAPGET windows |
| College/institution seats | High | High | Add bulk codes, seat management, and institution reporting after core entitlement work |
| Referral credits | Medium | Medium | Give validity-day credits only after anti-abuse controls and funnel analytics exist |
| Renewal reminders | Medium | Low | Start in-product; add consented messaging later |
| Paid e-book bundles | Medium | Medium | Use the existing reader/catalog with protected files and clear ownership/licensing |

Avoid ads or undisclosed clinical-product affiliates inside educational/diagnostic content; they would weaken the trust advantage of the current safety-focused Diagnosis Hub.

## 5. Recommended implementation roadmap

### Phase 0 — Stop leakage and broken journeys (1–3 days)

1. Fix login/signup intro completion.
2. Correct the two e-book filenames and other verified broken links.
3. Disable or relabel the ten missing Prof pillar destinations.
4. Remove premium files from `public/` and introduce authenticated delivery.
5. Add server-side premium authorization to paid routes.

### Phase 1 — Make the product trustworthy and measurable (3–7 days)

1. Decide duration-only versus feature-tiered plans and align pricing copy with enforcement.
2. Consolidate analytics and add paid-funnel events.
3. Fix global contrast tokens, focus styles, and mobile-menu accessibility.
4. Move desktop navigation to a safer breakpoint or compact it.
5. Add a visible, contextual upgrade entry point.
6. Add internal-link and public-asset validation to CI.

### Phase 2 — Improve retention and maintainability (1–2 weeks)

1. Add post-purchase success/onboarding and renewal reminders.
2. Persist learner progress and make checklist controls semantic.
3. Merge duplicate 3D routes and extract the quiz engine.
4. Redirect/delete confirmed legacy routes and remove dead remnants/assets.
5. Move the experimental design lab out of primary production navigation.

### Phase 3 — Test growth (after reliable funnel data exists)

1. Run one free-preview/paywall boundary experiment.
2. Test exam-season bundles.
3. Pilot referral credits with abuse controls.
4. Validate demand for college/institution licensing before building seat administration.

## 6. Strengths worth preserving

- Pricing is unusually clear about INR amounts, one-time passes, no auto-debit, payment provider, policies, and support.
- Razorpay order activation is transactional and idempotent across client verification and webhook processing (`lib/payments/razorpay.ts:107-214`).
- Payment UI has loading, dismissal, verification, success, and recoverable error states.
- The Diagnosis Hub clearly frames content as educational, surfaces red flags, and uses careful medical-safety language.
- Shared `Navbar`, `Footer`, `ThemeProvider`, `AuthProvider`, and semantic tokens provide good leverage for system-wide fixes.
- The homepage uses fluid sizing extensively, and many layouts already use responsive grids and intentional overflow handling.
- Profile membership status includes active/expired states, validity, remaining days, and a payment reference.

## 7. Verification checklist after fixes

- Run `npm run typecheck`, `npm run lint`, and `npm run build` with a committed lockfile.
- Crawl all internal links and verify exact-case public asset paths.
- Verify anonymous, free, expired, paid, refunded, and admin access states server-side.
- Confirm direct premium file URLs fail without authorization and signed URLs expire.
- Exercise Razorpay test-mode success, dismissal, failure, duplicate webhook, refund, and delayed webhook flows.
- Test viewports at 320, 375, 768, 1024, 1100, 1280, and 1440 px.
- Test keyboard-only navigation, screen-reader labels, focus restoration, dark/Batman themes, and reduced-motion mode.
- Validate contrast for normal and large text across every semantic token/theme combination.
- Confirm funnel events are deduplicated and reconcile successful payments with the payment-order ledger.
