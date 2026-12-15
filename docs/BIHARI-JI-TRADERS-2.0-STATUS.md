# Bihari Ji Traders 2.0 implementation status

Reviewed: 2026-12-15 (Asia/Kolkata)

Development branch: `feat/bihari-ji-traders-2.0`

## Completed in the development branch

- Reworked the public catalogue into a mobile-first, minimalist product showcase with responsive product, brand, and category views; frosted navigation; and a mobile bottom bar.
- Added system, light, and dark themes, reduced-motion support, product search and filters, saved lists, and refreshed product detail and owner dashboard views.
- Added an owner-managed brand registry for creating brands and editing public descriptions, order, and visibility. Product entry and public filters use the registry; existing product rows are preserved. Brand names and URL slugs are fixed at creation to keep text-backed product records and links consistent.
- Added 91 normalized Mr. Cook product families from 95 source listings. 88 have source-linked exact-model primary imagery; three without an exact image remain drafts. Product IDs used internally are not shown as manufacturer model codes, and no storefront selling prices are imported or shown as MRP.
- Kept the catalogue informational: no cart, checkout, payment, or customer-registration flow.
- Tightened owner authentication and upload validation.
- Added backup, media restore, database comparison, and migration-runbook tooling.
- Added pinned OpenNext/Wrangler build checks and a Wrangler dry-run guard for Workers Free bundle and static-asset limits.
- Added a request-scoped Drizzle/PostgreSQL adapter for Cloudflare Hyperdrive while retaining the Netlify database path for production rollback. OpenNext 1.20.20 and Wrangler 4.148.0 are pinned in the lockfile and used directly by CI.

## Data preservation and rollback

- The original migration baseline remains in Git history. PR #1 merged the earlier redesign; PR #2 has now merged the 2.0 implementation into `main`. Netlify auto-published the merged main revision as production deploy `6b1fd1eb5de3ae9ebe0d3879` on Dec 14, 2026 at 4:54 PM Asia/Kolkata. The Netlify runtime and rollback target remain active.
- The Hawkins product manifest, seed migration, tracked media, Netlify configuration, and production database remain in place. The brand-registry migration is additive.
- A separate additive Mr. Cook migration preserves the existing 584 product rows and brings the development seed to 675 total rows. CI now checks 584 pre-existing rows, 91 Mr. Cook families, 88 Mr. Cook image-backed public rows, three drafts, and no Mr. Cook price values.
- CI loads the checked-in seed into a disposable PostgreSQL database and asserts that all 584 Hawkins product records remain. This does not prove the live Netlify product count or a Neon restore.
- The live Netlify production database browser currently shows 13 tables, 584 rows in `products`, and 6 rows in `brands`. It also lists 578 `product_manuals`, about 2.63K `product_images`, and about 3.18K `product_specs`. This confirms the source product count only; no dump/export or Neon parity check has been completed. The checked dashboard view exposes a masked read-only connection string but no portable snapshot download. Its SQL console export controls did not produce a usable export in this session; no source data was changed or downloaded.
- Netlify reports daily scheduled backups retained for 3 days and a backup for the latest production publish. The dashboard lists a Dec 14, 2026 4:54 PM Asia/Kolkata on-publish backup and restore controls, but no portable dump download. The production full-access personal-token control remained off. No independent, checksum-verified export or restore has been completed.
- The Netlify Blobs panel reports that Blobs are not in use. Product media is tracked in the repository, and no separate Netlify Blob export was found. The backup scripts now require an explicit `skip` or `export` mode; `skip` writes a manifest without querying the store, while `export` requires the Netlify site ID and token.
- A Neon project named `bihari-ji-traders-catalogue` is on the Free plan in AWS ap-southeast-1 (Singapore), with PostgreSQL 18. Its main branch is ready but has no application tables; no production data has been imported. No paid plan or billing setup was activated.
- Cloudflare account access was verified. The account API currently lists zero Workers and zero Hyperdrive configurations. No Neon connection string has been sent to Cloudflare and no Worker has been deployed.
- The supplied United Metalik July 2026 PDF was materialized and reviewed as an image catalogue. The official storefront feed was checked on 2026-12-14. Product sale prices and SKU fields were omitted; no MRP or manufacturer model code was inferred. The MealMaster image was cropped from the supplied catalogue. Three products (Caldo, Economix, and Masterpress) have no exact image in the checked official sources and remain drafts.
- Image source URLs are official United Metalik storefront assets and the supplied catalogue. The project owner confirms that written permission to use United Metalik product images is held. The permission document is not stored in the repository. Product marketing descriptions are excluded; the manifest retains structured facts and provenance URLs.

## Verification

GitHub Actions run [49375402276](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/actions/runs/49375402276), on revision `9ac546a01884ead38646389686b79bc7eaa59817`, passed all gates: the disposable PostgreSQL seed preserved all 584 original rows and verified the 91 Mr. Cook families (88 image-backed, three drafts); lint, type checking, all 19 unit tests, the Next.js production build, OpenNext Worker compatibility, the Wrangler Workers Free dry run, and Playwright (15 passed; one configured project skipped). Playwright verified catalogue views, owner-only access, 320/360/390/430 px mobile widths, 768/1024 px tablet widths, and 1280 px desktop layout. Local Playwright cannot run the database-backed checks without a local database; CI supplies a disposable PostgreSQL database.

The Wrangler dry run reported 6,700.76 KiB uncompressed (1,362.81 KiB gzip), and CI counted 2,789 static assets. The 64 MiB Worker, 20,000-file, and 25 MiB per-file checks passed. This was a non-deploying dry run; it does not measure live Worker CPU, Neon storage/egress, or production runtime behavior.

Current adapter work on this branch passes `npm run typecheck`, `npm run lint`, the ordinary Next.js build, and the OpenNext 1.20.20 build. The local Node production server returned HTTP 200 for `/`. Wrangler 4.148.0's non-deploying dry run reported 6,657.79 KiB uncompressed (1,362.90 KiB gzip) and read 3,437 static assets. The Worker exposes no `HYPERDRIVE` binding yet, so this validates bundle compatibility and limits only; it does not exercise Neon queries.

## Remaining migration gates

- Use the masked Netlify production read-only connection string with `pg_dump` in a protected environment to create an independent export. This session did not reveal or copy the string, and no portable dump exists yet.
- Create an independent database and media backup, record checksums, restore into Neon, and compare the live product table with all 584 source records before cutover.
- After the source/Neon parity check passes, apply the brand-registry migration and then the additive Mr. Cook migration to the isolated Neon database. Verify 675 total product rows, including all 584 source rows, 91 Mr. Cook families, 88 image-backed entries, and 3 drafts.
- After the Neon connection transfer is approved, configure the Worker's `HYPERDRIVE` binding and preview against restored data. The binding is not configured; the code path has passed the OpenNext build but has not exercised Neon queries.
- Keep Netlify packages, configuration, migrations, and media paths until backup, restore, parity, runtime, and rollback checks pass.
- Complete a manual assistive-technology review and a production-like upload/cache rehearsal.
- Supply exact authorized imagery for Caldo, Economix, and Masterpress before publishing those three drafts; no exact image was found in the official sources checked on 2026-12-14.

Netlify auto-published PR #2 and applied the additive brand-registry migration; the live database still lists 584 products and now has 6 brand rows. No direct production SQL edits were made in this session. No billing was activated, and no Cloudflare deployment was performed.

## External configuration required

- Netlify is connected for project and dashboard access. The dashboard exposes a masked production read-only connection string and SQL console; this session did not reveal or copy the string. The connected MCP has no database-export action, and a protected `pg_dump` is still required. Keep the full-access personal-token control off.
- The new Neon Free project is ready for isolated restore and verification. The Cloudflare account is available, but Hyperdrive and Worker deployment are not configured.
- The requested migration authorizes using the Neon connection string for Cloudflare Hyperdrive. Hyperdrive remains unconfigured until Neon contains the restored and verified production data.
- The owner reports that the written image permission is held outside this repository. Exact imagery remains needed for three draft products.
