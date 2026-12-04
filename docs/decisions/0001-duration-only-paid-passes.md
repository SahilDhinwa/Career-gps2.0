# ADR 0001: Duration-only paid passes

**Status:** Accepted
**Date:** 2 December 2026

## Context

The application grants one effective paid state, `isPremium`, while the pricing
configuration previously advertised different feature sets for 30-day,
180-day, and 365-day passes. No route or file-delivery layer enforces
plan-specific features. Advertising feature tiers without enforcing them creates
a fulfillment and trust mismatch.

## Decision

All paid passes grant the same `pro` feature set. Passes differ only by:

- price;
- validity duration: 30, 180, or 365 days;
- mathematically verifiable savings from purchasing a longer validity period.

The shared feature set is defined once as `PRO_FEATURES` in
`lib/payments/plans.ts`. Each plan declares `featureSetId: "pro"` and uses the
same feature list.

## Renewal and mixed-pass behavior

- A purchase made while access is active adds its duration to the current
  expiry.
- A purchase made after expiry starts from the purchase time.
- Buying a different pass changes only the number of days added; it does not
  upgrade or downgrade features.
- `premiumPlanId` and `premiumPlanName` represent the most recently purchased
  pass, not a feature tier. The profile labels this value `Last Pass / Grant`.

## Manual grants

- A manual grant with no expiry represents unlimited Pro access.
- A time-limited manual grant must include an explicit future expiry.
- Grant, extension, and revocation operations will be made explicit and
  server-owned under task PR-043.

## Security boundary

This decision aligns product packaging with the current single-feature-set
model. It does not make the existing client-side `PremiumGate` a security
boundary. Server-side entitlement checks and private file delivery remain
required under PR-010 and PR-011.

## Consequences

- Pricing can compare duration and savings without implying feature exclusivity.
- Every paid customer receives the same Pro content during the active period.
- Future feature tiers require a new ADR and server-enforced entitlement keys
  before they may be advertised.
