# Product event taxonomy

Events are allowlisted in `lib/analytics/events.ts`. They measure page, search,
paywall, checkout, quiz, and renewal funnels. Payloads may contain only a route,
content identifier, plan identifier, or numeric aggregate. Do not send names,
email addresses, raw IP addresses, free text, answers, health information, or
payment credentials. Visitor identifiers are first-party HTTP-only cookies;
visitor records expire after 90 days and can be deleted from the Privacy Policy.

New events require a named decision, data-owner approval, documented purpose,
retention period, and a policy update when the purpose is not already disclosed.

The ingestion endpoint stores only daily counts and numeric value aggregates.
It does not store a visitor ID, account ID, query text, answers, or per-event
records. Aggregate documents expire after 400 days through the configured TTL
policy. The approved event names are the exported `PRODUCT_EVENTS` allowlist.
