# Observability contract

Server logs are structured JSON with a timestamp, level, event name, request ID,
and non-sensitive identifiers. Secrets, cookies, signatures, raw request bodies,
emails, and payment credentials are forbidden. Alert on sustained 5xx responses,
payment verification failures, webhook reconciliation failures, entitlement
revocations, health-check failures, and unusual rate-limit volume. Production
hosting must retain application logs for 30 days and restrict access to operators.
