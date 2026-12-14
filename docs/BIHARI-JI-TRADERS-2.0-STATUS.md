# Bihari Ji Traders 2.0 implementation status

Reviewed: 2026-12-14 (Asia/Kolkata)

Development branch: `feat/bihari-ji-traders-2.0`

## Completed in the development branch

- Reworked the public catalogue into a mobile-first, minimalist product showcase with responsive product, brand, and category views; frosted navigation; and a mobile bottom bar.
- Added system, light, and dark themes, reduced-motion support, product search and filters, saved lists, and refreshed product detail and owner dashboard views.
- Added an owner-managed brand registry for creating brands and editing public descriptions, order, and visibility. Product entry and public filters use the registry; existing product rows are preserved. Brand names and URL slugs are fixed at creation to keep text-backed product records and links consistent.
- Added a Mr. Cook brand route and spelling normalization. No Mr. Cook products are published without verified model information and authorized images.
- Kept the catalogue informational: no cart, checkout, payment, or customer-registration flow.
- Tightened owner authentication and upload validation.
- Added backup, media restore, database comparison, and migration-runbook tooling.
- Added pinned OpenNext/Wrangler build checks and a Wrangler dry-run guard for Workers Free bundle and static-asset limits.

## Data preservation and rollback

- The original migration baseline remains in Git history. PR #1 merged the earlier redesign and migration-preparation work into `main`; this task has not deployed or removed the Netlify runtime.
- The Hawkins product manifest, seed migration, tracked media, Netlify configuration, and production database remain in place. The brand-registry migration is additive.
- CI loads the checked-in seed into a disposable PostgreSQL database and asserts that all 584 Hawkins product records remain. This does not prove the live Netlify product count or a Neon restore.
- The Netlify project database view showed 12 tables and 7,007 total rows; that total is not a product count. Netlify access is now connected for this session, but the connected tool exposes no production SQL query or portable database dump. Live product count and parity with the 584-row source manifest remain unverified.
- Netlify reports daily and on-publish backups. Scheduled backups are retained for 3 days; on the Free plan, on-publish retention keeps the latest published deploy backup. The dashboard exposes restore actions, not a downloadable dump. The production full-access personal-token control remained off. No independent, checksum-verified export or restore has been completed.
- The Netlify Blobs panel reports that Blobs are not in use. Product media is tracked in the repository, and no separate Netlify Blob export was found. The backup scripts now require an explicit `skip` or `export` mode; `skip` writes a manifest without querying the store, while `export` requires the Netlify site ID and token.
- A Neon project named `bihari-ji-traders-2-0` was created on the Free plan in AWS Asia Pacific 1 (Singapore), with Postgres only. It is empty; no production data has been imported. No paid plan or billing setup was activated.
- Cloudflare account access was verified. This session has not created a Worker or Hyperdrive configuration, entered a Neon connection string into Cloudflare, or deployed anything.
- The attached Mr. Cook PDF has 8 pages but no extractable text. Local file materialization failed because this workspace could not resolve the download host. Product codes, specifications, prices, and image reuse rights remain unverified; the Mr. Cook catalogue stays empty.

## Verification

GitHub Actions run [49274809703](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/actions/runs/49274809703), on revision `16abe2600ede75951ff83f246da43d90777fd123`, completed successfully after the explicit Netlify Blob backup-mode changes. It passed the disposable-database assertion for 584 product rows and six brands, lint, type checking, all 15 unit tests, the Next.js production build, the OpenNext Worker build, Wrangler's Workers Free dry-run size and asset checks, and Playwright (15 passed; one configured project skipped).

The Wrangler dry-run reported 6,698.01 KiB uncompressed (1,361.23 KiB gzip). The CI guard counted 2,701 static assets. The 64 MiB Worker, 20,000-file, and 25 MiB per-file checks passed. This was a non-deploying dry run; it does not measure live Worker CPU, Neon storage/egress, or production runtime behavior.

## Remaining migration gates

- Establish a secure read-only route to export the live Netlify production database. The dashboard login alone did not provide this session with a database dump or query interface.
- Create an independent database and media backup, record checksums, restore into Neon, and compare the live product table with all 584 source records before cutover.
- Apply the additive brand-registry migration to the restored Neon database and verify the restored Hawkins catalogue.
- Configure Cloudflare Hyperdrive for Neon and run a Workers preview against the restored data. No Neon credential has been sent to Cloudflare.
- Keep Netlify packages, configuration, migrations, and media paths until backup, restore, parity, runtime, and rollback checks pass.
- Complete a manual assistive-technology review and a production-like upload/cache rehearsal.
- Add Mr. Cook products only after model details are verified and permission to reuse product imagery is established.

No production data was changed. No billing was activated, and no deployment was performed.

## External configuration required

- Netlify is connected for project and dashboard access, but the connected tool does not expose production SQL or database-export actions. A secure read-only production connection or portable dump is still required. Keep the full-access personal-token control off.
- The new Neon Free project is ready for isolated restore and verification. The Cloudflare account is available, but Hyperdrive and Worker deployment are not configured.
- User confirmation is required before the Neon database connection string is submitted to Cloudflare Hyperdrive.
- Mr. Cook source details and product-image reuse permission are still needed before publishing that catalogue.
