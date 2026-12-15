# Bihari Ji Traders 2.0 implementation status

Reviewed: 2026-12-15 (Asia/Kolkata)

Development branch: `feat/bihari-ji-traders-2.0`

## Completed in the development branch

- Reworked the public catalogue into a mobile-first, minimalist product showcase with responsive product, brand, and category views; frosted navigation; and a mobile bottom bar.
- Added system, light, and dark themes, reduced-motion support, product search and filters, saved lists, and refreshed product detail and owner dashboard views.
- Added an owner-managed brand registry for creating brands and editing public descriptions, order, and visibility. Product entry and public filters use the registry; existing product rows are preserved. Brand names and URL slugs are fixed at creation to keep text-backed product records and links consistent.
- Added 91 normalized Mr. Cook product families from 95 official `buyunited.in` listings (`2026-12-15` re-verification). 88 have source-linked exact-model imagery totalling **541** local WebP images (87 primary `buyunited.in` assets, 1 cropped `MealMaster` image from the supplied July 2026 PDF, and 453 deduplicated gallery/variant views) plus verified structural specifications and explicitly stated warranties; three (`Caldo`, `Economix`, `Masterpress`) still have zero authorized photos/manuals on `buyunited.in` and remain drafts. Product IDs used internally (`MC-*`) are not shown as manufacturer model codes, and no storefront selling prices are imported or shown as MRP.
- Added a responsive, browser-persisted **Product Basket** (`/basket`, `/api/catalogue/basket`, `BasketContext`, `BasketControls`, live count badges in `SiteHeader` and `MobileBottomNav`, quantity steppers/numeric input, clear/remove actions, empty/loading states, and graceful cleanup when stored items leave the public catalogue) while keeping the catalogue strictly non-commerce (no checkout, payment, customer registration, availability promises, or list-sending integrations).
- Fixed theme contrast across dark mode surfaces (`globals.css`), dynamic brand visibility alignment in footer and sitemap (`sitemap.ts`, `SiteFooter.tsx`), hidden-category facet exclusion (`catalog-queries.ts`), brand-accurate detail references (`ProductDetailView.tsx`), Workers-safe dynamic `sharp` guard (`/api/admin/uploads`), admin UI refresh/error handling, `compare-databases.ts` auditing all 13 tables including `brands` with URL redaction, and `scripts/backup-catalogue.sh` restrictive `umask 077` / PG env argument handling.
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

- **Prior CI run**: GitHub Actions run [49375402276](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/actions/runs/49375402276) on `9ac546a01884ead38646389686b79bc7eaa59817` passed previous gates before the basket and Mr. Cook gallery updates.
- **Current local verification on `feat/bihari-ji-traders-2.0` (2026-12-15)**:
  - `npm run lint`, `npm run typecheck`, `npm test` (5 test files, 24 unit tests passing), and `npm run build` all passed.
  - **OpenNext / Wrangler dry run**: `CF_WORKERS_BUILD=true ./node_modules/.bin/opennextjs-cloudflare build` and `./node_modules/.bin/wrangler deploy --dry-run` succeeded with `6819.84 KiB` (`6,983,516` bytes vs 64 MiB limit) uncompressed Worker upload (`1387.39 KiB` gzip) and `3,245` static assets (`< 20,000` limit, zero assets `> 25 MiB`). This validates bundle compatibility and static limits locally without live `HYPERDRIVE` execution.
  - **Disposable PostgreSQL rehearsal (`PGlite 17.5`)**:
    - Applied schema, Hawkins seed, and `brand_registry` migrations (`584` products, `6` brands), cloned database data directory, and verified `scripts/compare-databases.ts` reported `differences: []` across all 13 tables (`products` 584, `brands` 6, `categories` 7, `subcategories` 24, `product_images` 2628, `product_manuals` 578, `product_specs` 3183, `site_settings` 1, `audit_logs` 1, `import_runs` 1, plus auth tables), plus confirmed it detects mismatched schemas/rows before Mr. Cook migration.
    - Applied `20261214020000_mrcook_catalogue/migration.sql`: verified `675` total products (`584` non-Mr. Cook, `91` Mr. Cook families: `88` published, `3` drafts, `0` Mr. Cook MRPs), `88` distinct image-backed Mr. Cook products with `541` `product_images` rows, `0` missing files on disk (`scripts/verify-catalogue.ts`), and `6` brands.
  - **Playwright E2E (`npm run test:e2e`) against seeded disposable PostgreSQL**: `17 passed` (`1` mobile mirror skipped on the stateful desktop-only owner test) across `desktop` (`1280x800`) and `mobile` (`390x844`), verifying `320, 360, 390, 430, 768, 1024, 1280` px layouts across home, `/catalogue`, `/product/silky-pressure-cooker`, and `/basket`; dark-mode contrast styling; Mr. Cook `1 / 11` gallery, `5 Years` warranty, and absence of Hawkins links; full persisted Basket add/increment/reload/unlisted-cleanup/clear flows; `robots.txt`/`sitemap.xml`; and owner-only admin login/settings/backup flows.

## Remaining migration gates

- **Blocked external access in this environment**:
  - `SOURCE_DATABASE_URL`, `TARGET_DATABASE_URL`, `NETLIFY_DB_URL`, `DATABASE_URL`, `NETLIFY_AUTH_TOKEN`, `CLOUDFLARE_API_TOKEN`, and `NEON_API_KEY` are all unset in this environment.
  - Connected `netlify_netlify` MCP requires user sign-in, `npx wrangler whoami` is unauthenticated, and no `neonctl`, Neon MCP, or Cloudflare MCP server is authenticated/available here; Cloudflare `billing:read` and live Neon/Cloudflare Free-tier usage metrics could not be checked live.
  - Therefore, **migration halted cleanly before accessing live Netlify/Neon/Cloudflare resources**: no live Netlify `pg_dump` snapshot exists yet, Neon remains untouched/empty, no `HYPERDRIVE` binding was created, and no live Worker deploy or DNS/traffic cutover was executed.
- Obtain the rotated Netlify production read-only `SOURCE_DATABASE_URL` in a protected environment and create a `0600` custom-format `pg_dump` outside Git with verified SHA-256 and `pg_restore --list`.
- Restore the dump into the empty Singapore Neon Free target via `TARGET_DATABASE_URL` (direct unpooled connection), verify 100% 13-table parity via `scripts/compare-databases.ts` at 584 products, inspect migration history, then apply only missing migrations (likely `20261214020000_mrcook_catalogue/migration.sql` if `20261214010000_brand_registry` is already present from PR #2) to reach 675 products.
- After authenticating Cloudflare (`billing:read` + Workers/Hyperdrive permissions) and confirming Free-tier headroom, configure a least-privilege Neon credential in Hyperdrive (`HYPERDRIVE`) and preview the Worker against restored Neon data before any cutover. Keep Netlify production live as rollback throughout.
- Supply exact authorized imagery for `Caldo`, `Economix`, and `Masterpress` before publishing those three drafts (`buyunited.in` had zero images on `2026-12-15`).

## External configuration required

- Netlify (`biharijitraders`) live site and database remain active rollback with 584 products and 6 brands; no production data was read, exported, or modified in this session.
- Authorize/provide protected `SOURCE_DATABASE_URL` (rotated read-only), `TARGET_DATABASE_URL` (Neon direct), and authenticated Cloudflare (`billing:read`, Workers/Hyperdrive) sessions in an environment with access before resuming live cutover.
- Note that the owner holds written United Metalik image permission outside the repository; ensure all 541 images remain covered by that agreement prior to public cutover.
