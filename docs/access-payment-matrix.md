# Production access and payment matrix

| State | Paid page/file | Expected behavior |
|---|---:|---|
| Anonymous | Deny | Redirect page to login; file API 401 |
| Authenticated free | Deny | Paywall/page 403; file API 403 |
| Active 30/180/365-day pass | Allow | Server entitlement and signed file URL |
| Expired | Deny | Renewal prompt; no file URL |
| Refunded/disputed | Deny | Entitlement revoked by provider event |
| Manual unlimited | Allow | Typed audited admin grant |
| Admin | Allow | Live admin claim and non-disabled user |
| Reviewer | No implicit Pro | Reviewer role only authorizes reviewer APIs |
| CMS reviewer | No implicit Pro | Requires live admin + reviewer claims |
| Disabled/revoked | Deny | Revocation-checked session fails immediately |
| Duplicate/out-of-order event | No duplicate grant | Immutable event ledger and paid-state guard |

Automated unit and emulator tests cover policy, rules, wrong provider facts,
transition ordering, duplicate replay guards, and cross-user access. Final
provider test-mode replay remains required in the deployed staging project.
