# Development and deployment

## Local setup

1. Install Node 22.12 and pnpm 11.25.
2. Copy `.env.example` to `.env.local`; use a non-production Firebase project
   and Razorpay test keys.
3. Run `pnpm install --frozen-lockfile`, `pnpm validate:env`, then `pnpm dev`.
4. Run Firebase emulators for rules/payment tests. Never point local tests at
   production project IDs.

## Environments

- Local and CI use emulator/test projects and Razorpay test mode.
- Staging uses separate Firebase/Auth/Storage/Razorpay resources and test data.
- Production secrets are injected by the hosting provider and are never stored
  in Git or client-prefixed variables.

Before deployment run `pnpm check`, `pnpm test:rules`, `pnpm test:contracts` and
`pnpm build`. Deploy committed Firestore/Storage rules from the same release.
Verify public/admin Firebase project IDs match. Rotate service-account and
webhook secrets after suspected exposure and follow `docs/runbooks/`.

## One-time profile image migration

Run `pnpm migrate:profile-images` first in dry-run mode. It inventories legacy
embedded JPEG profile images without writing. Resolve every rejected row by
asking the user to re-upload a bounded JPEG, then run
`pnpm migrate:profile-images --apply` with production credentials during a
maintenance window. Re-run dry-run until `eligible` is zero, verify owner-only
delivery, and retain the command output as release evidence.
