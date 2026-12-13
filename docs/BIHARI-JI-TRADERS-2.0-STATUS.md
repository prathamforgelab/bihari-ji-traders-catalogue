# Bihari Ji Traders 2.0 implementation status

Development branch: `feat/bihari-ji-traders-2.0`

## Completed in the development branch

- Reworked the public catalogue into a mobile-first, minimalist product showcase with responsive product, brand, and category views; frosted navigation; and a mobile bottom bar.
- Added system, light, and dark themes, reduced-motion support, product search and filters, saved lists, and refreshed product detail and owner dashboard views.
- Added an owner-managed brand registry for creating brands and editing public descriptions, order, and visibility. Product entry and public filters use the registry; existing product rows are preserved. Brand names and URL slugs are fixed at creation to keep text-backed product records and links consistent.
- Added an owner-managed brand registry for creating brands and editing public descriptions, order, and visibility. Product entry and public filters use the registry; existing product rows are preserved. Brand names and URL slugs are fixed at creation to keep text-backed product records and links consistent.
- Added a Mr. Cook brand route and spelling normalization. No Mr. Cook products are published without verified model information and authorized images.
- Kept the catalogue informational: no cart, checkout, payment, or customer-registration flow.
- Tightened owner authentication and upload validation.
- Added backup, media restore, database comparison, and migration-runbook tooling.
- Added pinned OpenNext/Wrangler build checks and a Wrangler dry-run guard for the current Workers Free bundle and static-asset limits.

## Data preservation and rollback

- The original migration baseline remains in Git history. PR #1 merged the earlier redesign and migration-preparation work into `main`; this task did not modify `main` or deploy. Confirm the live deployment and a verified backup before treating any branch as the production rollback target.
- The Hawkins product manifest, seed migration, tracked media, Netlify configuration, and production database have not been removed or overwritten. The new brand registry migration is additive; CI applies it to a disposable database and asserts that all 584 product rows remain.
- CI seeds a disposable PostgreSQL database from the checked-in migration and asserts that it contains exactly 584 Hawkins records. This validates the source migration in CI; it does not validate production inventory or a Neon restore.
- The attached Mr. Cook PDF has no text returned by the document parser. Product codes, specifications, prices, and image reuse rights therefore remain unverified; the Mr. Cook catalogue stays empty.

## Verification

GitHub Actions run [49157945063](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/actions/runs/49157945063), on code revision `f7e2a93485cfb6587a7e934bf736c1beaf0fc54b`, completed successfully. It passed the disposable database assertions for 584 product rows and six brands, lint, type checking, all 15 unit tests, the Next.js production build, the OpenNext Worker build, Wrangler's Workers Free dry-run size and asset checks, and Playwright (15 passed; one configured project skipped).

The Wrangler dry-run in run [49157945063](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/actions/runs/49157945063) reported 6,698.02 KiB uncompressed (1,361.19 KiB gzip). The CI guard counted 2,701 static assets; the 64 MiB Worker, 20,000-file, and 25 MiB per-file checks passed. This was a non-deploying dry run; it does not measure real Worker CPU, database use, Neon storage/egress, or live runtime behavior.

## Remaining migration gates

- No production database or media backup has been created or restored in this session.
- No production source database or blob store was available for a row-by-row and checksum comparison.
- The runtime database adapter still uses Netlify Database; Neon and Cloudflare Hyperdrive are not wired into application requests.
- The brand registry migration still must be applied to a production database during a controlled migration; CI applies it only to a disposable test database.
- Neon is not configured, no database has been imported, and no Cloudflare Workers runtime preview has been run against restored data.
- Netlify packages, configuration, database migrations, and media paths remain in place until backup, restore, parity, runtime, and rollback checks pass.
- A manual assistive-technology review and a production-like upload/cache rehearsal remain outstanding.

## External configuration required

Before migration can be completed, provide access to the current Netlify database and blob store so an export and checksum-verified backup can be taken. An empty Neon Free project and Cloudflare account binding will also be needed for isolated validation; no paid plan, billing method, or deployment should be enabled. Mr. Cook model documentation and permission to reuse product photography are required before adding its products.

No production data was changed. No billing was activated, and no deployment was performed.
