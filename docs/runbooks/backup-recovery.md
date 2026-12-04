# Backup and recovery plan

Target RPO/RTO: payment, entitlement and audit data RPO ≤ 1 hour/RTO ≤ 4 hours;
profiles, progress and CMS RPO ≤ 24 hours/RTO ≤ 8 hours; aggregate analytics RPO
≤ 24 hours/RTO ≤ 24 hours. Enable Firestore point-in-time recovery and daily
scheduled backups in the production project, with a retention policy meeting
tax and business requirements. Restrict backup restore permissions.

Quarterly, restore the latest backup to a separate non-production project. Run
schema counts, entitlement/payment referential checks, clinical validators,
rules tests, and synthetic journeys. Record source backup, target project,
start/end time, observed RPO/RTO, count differences, failures, approver, and
cleanup. Never test a restore by overwriting production.

Last restore exercise: **not yet executed — production project access required**.
This is a go-live blocker, not an accepted exception.
