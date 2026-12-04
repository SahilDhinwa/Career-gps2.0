# ATREYA Med operations runbook

## Deploy and promote

1. Use Node from `.node-version` and the package-manager version in `package.json`.
2. Run frozen install, environment validation, typecheck, lint, contract,
   clinical, rule-emulator, browser, license, audit, and production-build checks.
3. Deploy Firestore rules/indexes and Storage rules from `firebase.json` to a
   staging project. Run synthetic checks against staging with
   `SYNTHETIC_BASE_URL` and a short-lived test-user `SYNTHETIC_ID_TOKEN`; revoke
   that test session immediately afterward.
4. Promote the same commit and immutable environment configuration to
   production. Never copy staging credentials into production.
5. Keep production payments disabled until the P0/P1 go-live evidence is signed.

## Rollback

Redeploy the last known-good immutable build, restore the previous secret
versions, and redeploy the matching rules/indexes only when schema-compatible.
Do not delete payment events. Reconcile webhooks received during the incident.

## Rules, indexes and TTL

Run `firebase deploy --only firestore:rules,firestore:indexes,storage`. Configure
TTL for `expiresAt` in `rate_limits`, `analytics_rate_limits`,
`analytics_sessions`, `checkout_intents`, `visitors`, and
`product_event_daily`. Confirm emulator tests
before deployment and read back active rules afterward.

## Claims and privileged access

Grant admin/reviewer claims only through an approved operator procedure with a
ticket, approver, reason, and expiry. After changing claims, revoke refresh
tokens with the Admin SDK so live-role checks take effect immediately. Review
privileged users monthly. Never use ad-hoc local scripts against production.

## Secrets and Razorpay

Rotate Firebase service credentials, rate/analytics salts, Razorpay API keys,
and webhook secret independently. Add new versions, verify staging, switch
production, then revoke old versions. During webhook incidents, preserve raw
provider event IDs, replay from Razorpay, and reconcile orders, immutable event
ledger, and entitlements through the finance dashboard.

## Analytics and CMS recovery

Pause analytics writes before migrations, retain migration audit records, and
resume only after count reconciliation. CMS changes require independent review;
restore published content from the last backup and never rewrite audit history.

## Alert ownership

The on-call operator owns 5xx, readiness, payment, security and backup alerts.
Page immediately for readiness failure over five minutes, payment verification
failure above 5% for ten minutes, any sustained webhook failure, or a confirmed
privilege escalation. Record timeline, scope, mitigation and follow-up.
