# Private content migration and rollback

The owner-approved BAMS papers, notes and practical templates use their original
free public URLs. The public files restored from `7882427` are the approved
copies. To withdraw one, remove it from `public/` and mark it `unverified` in
the asset manifest in the same release.

The source PDFs under `private-content/` are quarantined migration inputs. They
are not part of Next.js public delivery and must not be deployed as static files.

1. Complete the rights register in `docs/content-rights-register.md`.
2. Upload only rows marked `verified` to the private Firebase Storage bucket at
   `pro-content/<objectPath>`.
3. Keep bucket-wide public access prevention enabled. The application service
   account alone may read objects and issue five-minute signed URLs.
4. Set `FIREBASE_STORAGE_BUCKET` and exercise the access matrix for the selected
   protected content before enabling links.
5. Change the matching manifest entry to `rightsStatus: "verified"` only after
   both rights evidence and object checksum are confirmed.

Rollback by returning the manifest entry to `unverified`, which immediately
causes the delivery endpoint to return 404. Do not restore files under `public/`.
