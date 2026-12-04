# ADR 0003: Production data ownership

- Status: Accepted
- Date: 2026-12-02

## Decision

Firestore data is separated by authority. A field has exactly one authoritative
writer; duplicated values are display caches only and cannot grant access.

| Path | Contents | Authoritative writer | Client access | Retention |
| --- | --- | --- | --- | --- |
| `users/{uid}` | Name, email, avatar reference and profile timestamps | Account owner for allowlisted fields; server on account creation | Owner read/write allowlist | Account lifetime plus deletion window |
| `entitlements/{uid}` | Feature set, status, expiry, grant source and last order/payment | Payment webhook/verification transaction or audited admin operation | No direct read/write; served as a minimal session summary | Financial-support period plus policy retention |
| `payment_orders/{orderId}` | Provider order, expected amount/currency, owner and monotonic state | Payment API and signed provider events | No direct client access | Statutory financial retention |
| `payment_events/{eventId}` | Immutable signed provider event receipt and processing result | Webhook endpoint using create-only semantics | No direct client access | Statutory financial retention |
| `users/{uid}/progress/{itemId}` | Semantic learner progress | Account owner | Owner-only validated read/write | Account lifetime |
| `admin_audit_logs/{id}` | Privileged actor, operation, reason and before/after state | Server-only admin endpoints | No direct client access | Security/audit retention |

Firebase Authentication custom claims own privileged roles. Firestore profile
documents must not contain an authorization role. `entitlements/{uid}` is the
only source of truth for paid access; `users/{uid}` premium fields are legacy
and are removed by migration.

Every server-owned document carries `schemaVersion`, server timestamps and the
provider or actor that produced the change. Payment event documents are
immutable. Account deletion and retention jobs must preserve only records that
must be retained for fraud, dispute, tax or legal obligations and anonymize the
rest.

## Consequences

- UI access indicators come from a server-verified session summary.
- Firestore and Storage rules deny direct entitlement/payment access.
- Payment activation and revocation update orders, entitlements and audit data
  atomically.
- Profile and progress interfaces can evolve without widening authorization.
