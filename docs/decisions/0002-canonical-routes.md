# ADR 0002: Canonical routes and experimental content

**Status:** Accepted
**Date:** 2 December 2026

## Canonical routes

| Feature | Canonical route | Redirected aliases |
|---|---|---|
| 3D botanical studio | `/interactive-topics/sketchfab` | `/interactive-topics/terrarium`, `/dravyaguna` |
| Dinacharya planner | `/dinacharya` | `/dincharya` |
| Diagnosis Hub | `/diagnosis-hub` | `/diagnosis-hub-server` |
| About | `/about` | `/about-later` |

`/atreya/daily-regimen` remains a separate educational discovery module rather
than an alias of the interactive Dinacharya planner.

## Experimental content policy

The design lab under `/experimental` is a preview/development surface, not a
production product journey.

- Production discovery surfaces must not link to it.
- Experimental pages declare `noindex, nofollow`.
- When `ENABLE_EXPERIMENTAL_LAB` is not exactly `true`, all experimental paths
  redirect temporarily to the homepage.
- A dedicated preview deployment may set the variable to `true` for internal
  evaluation.

## Consequences

- Navigation, search and sitemap expose only canonical production routes.
- Existing bookmarks to legacy routes continue through permanent redirects.
- Duplicate route implementations can be removed later without breaking URLs.
