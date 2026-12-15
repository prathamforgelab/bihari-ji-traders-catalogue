# Cloudflare Workers and Neon migration runbook

**Status:** repository implementation and isolated Neon setup are complete. PR #2 has merged to `main`, and Netlify auto-published production deploy `6b1fd1eb5de3ae9ebe0d3879` on Dec 14, 2026 at 4:54 PM Asia/Kolkata. Its additive brand migration created `brands` with 6 seeded rows; the live `products` table still lists 584 rows. Netlify created an on-publish backup for that deploy. The Neon Free project remains empty. No Cloudflare setting, billing action, Hyperdrive binding, or Cloudflare deployment has been made. Netlify remains production and the rollback target until the remaining cutover gates pass.

## Target and compatibility

The current app is Next.js 16.5 with App Router, server components, route handlers, PostgreSQL, and server-side image uploads. Cloudflare documents its OpenNext adapter as supporting these Next.js features on Workers. Cloudflare recommends vinext for new apps, but vinext is currently beta; OpenNext is the lower-risk adapter to evaluate for this existing app. Use OpenNext 1.20.20 or later for Next.js 16.5 and validate the whole app with a Workers runtime preview before any cutover.

Neon PostgreSQL should connect through Cloudflare Hyperdrive. `src/db/index.ts` now selects an OpenNext request-scoped Drizzle/PostgreSQL client (`maxUses: 1`) when the Worker has a `HYPERDRIVE` binding and retains the Netlify adapter outside the Worker runtime. The binding is not configured yet, so the Hyperdrive path still needs a Workers preview against restored Neon data before removing Netlify database code.

As checked on 2026-12-14, Cloudflare Workers Free documents 100,000 Worker requests per day, 10 ms CPU per invocation, 128 MiB memory, 50 subrequests per request, 100,000 Hyperdrive statements per day, a 64 MiB uncompressed Worker script limit, and a 1-second startup limit. Neon Free documents $0 pricing with no credit card required, 100 projects, 10 branches per project, 100 compute-hours per month per project, 1 GB database storage per project, 5 GB egress per project, up to 2 CU, and scale-to-zero after 5 minutes of inactivity. The existing Neon project is on Free in Singapore. These provider quotas can change and do not guarantee that the application will fit them. CI runs Wrangler's non-deploying dry run and checks the bundle and static assets; preview still needs to measure CPU, query use, database size, and egress.

Workers Free allows up to 20,000 static asset files per version, with a maximum individual file size of 25 MiB. Check the generated .open-next/assets count, not the repository file count. The catalog's existing product photos are tracked static assets.

Cloudflare R2 is excluded from this zero-budget plan: enabling it currently uses an R2 subscription checkout and its free allowance is usage-capped. New owner uploads therefore need a verified billing-free storage design. A Neon bytea media table is a candidate, subject to measuring existing uploads and confirming they fit within Neon Free storage. Do not cut over uploads until the data has been exported, restored, and validated.

Provider references:

- [Cloudflare OpenNext adapter](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)
- [OpenNext Drizzle and Hyperdrive guidance](https://opennext.js.org/cloudflare/howtos/db)
- [Cloudflare Neon and Hyperdrive integration](https://developers.cloudflare.com/workers/databases/third-party-integrations/neon/)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Neon plans and quotas](https://neon.com/pricing)
- [Netlify Database backup and recovery](https://docs.netlify.com/build/data-and-storage/netlify-database/backup-and-recovery/)
- [Netlify Database access control](https://docs.netlify.com/build/data-and-storage/netlify-database/access-control/)
- [Netlify Database CLI reference](https://docs.netlify.com/build/data-and-storage/netlify-database/cli/)
- [Cloudflare R2 pricing and subscription requirements](https://developers.cloudflare.com/r2/pricing/)

## Before migration

1. Check out the development branch and install dependencies.
2. Use the masked production read-only PostgreSQL connection string shown in Netlify's production database dashboard. The connected Netlify MCP exposes no database SQL/export operation. The dashboard has a table browser and SQL console, plus a read-only connection string, but no portable database-dump download; this session did not reveal or copy the string. Netlify's interactive `database connect` CLI command targets local development, so do not treat it as a production export. Keep the "Allow personal access tokens full access to the production database" control disabled, use only a read-only connection with `pg_dump` from a protected terminal, and keep credentials out of source control.
3. Verify the existing Neon Free project is empty, remains on Free, and uses the Singapore region. Do not enable a paid plan or perform a billing action.
4. Do not restore over a database containing data. Keep the existing Netlify deployment and original data untouched while testing.

## Create a recoverable backup

The backup includes a PostgreSQL custom-format dump, repository-tracked public media, and local data/uploads when present. The connected Netlify dashboard reports that Netlify Blobs are not in use. The backup scripts now require an explicit `NETLIFY_BLOBS_EXPORT=skip` or `NETLIFY_BLOBS_EXPORT=export` choice. For the current dashboard state, select `skip`; the script writes a manifest marked `skipped` without calling `getStore` or listing objects. This records that the store was not queried; it does not claim the store is empty. If the dashboard or application configuration later confirms Blob usage, select `export` and provide the Netlify site ID and token. The export reads each object and records its SHA-256 hash. Never create or populate a store just to complete a backup.

    export SOURCE_DATABASE_URL='(Netlify production read-only PostgreSQL connection string)'
    export NETLIFY_BLOBS_EXPORT=skip
    bash scripts/backup-catalogue.sh

If Netlify Blobs are confirmed in use, choose `export` instead and provide the site ID and token through protected environment variables:

    export NETLIFY_BLOBS_EXPORT=export
    export NETLIFY_SITE_ID='(Netlify project ID)'
    export NETLIFY_AUTH_TOKEN='(Netlify token; never commit or print it)'
    bash scripts/backup-catalogue.sh

The script requires pg_dump, psql, Node.js, and npm. Backups are written under local-backups/ by default. Store a copy outside the repository and verify SHA256SUMS before proceeding.

## Test restoration before moving traffic

Restore the dump into a disposable, empty PostgreSQL database first:

    pg_restore --exit-on-error --no-owner --no-acl \
      --dbname="$RESTORE_TEST_DATABASE_URL" \
      local-backups/<backup-folder>/source.dump

If an existing Netlify blob store is found, restore its backup to a separate test store for a non-destructive rehearsal:

    export NETLIFY_RESTORE_STORE='bihariji-media-restore-test'
    export RESTORE_CONFIRM=YES
    npx tsx scripts/restore-netlify-blobs.ts \
      local-backups/<backup-folder>/netlify-blobs

The restore script verifies each media file's length and hash before writing. It does not delete unrelated keys. Keep any original store untouched until the migration has passed.

## Import and compare Neon

For the empty Neon target, restore the PostgreSQL dump using Neon's direct (unpooled) connection string. Then compare every catalog, settings, owner, session, audit, and import table against the source:

    export SOURCE_DATABASE_URL='(Netlify PostgreSQL connection string)'
    export TARGET_DATABASE_URL='(Neon direct PostgreSQL connection string)'
    npx tsx scripts/compare-databases.ts

The verifier now dynamically inspects every non-system table (including all 13 application tables such as `brands` plus any migration history tables present), compares row counts and deterministic SHA-256 fingerprints, redacts any PostgreSQL URLs in errors, and expects 584 product rows by default. Set `EXPECTED_PRODUCTS` only if a verified source backup proves a different count is correct. `scripts/backup-catalogue.sh` sets `umask 077` (`600` dump permissions), verifies dumps with `pg_restore --list`, and passes `PG*` variables without putting `SOURCE_DATABASE_URL` on process arguments. Do not continue if any table or media hash differs.

After the imported database passes parity at 584 products, inspect existing tables and migration history first so already-applied migrations (such as `20261214010000_brand_registry`, if already present from Netlify's PR #2 deploy) are not blindly re-applied. Apply only missing migrations before previewing the updated app. The project owner confirms written permission to use the United Metalik product images; retain the permission document outside Git and confirm it remains valid for the intended public site:

    psql "$TARGET_DATABASE_URL" -v ON_ERROR_STOP=1 -f netlify/database/migrations/20261214010000_brand_registry/migration.sql
    psql "$TARGET_DATABASE_URL" -v ON_ERROR_STOP=1 -f netlify/database/migrations/20261214020000_mrcook_catalogue/migration.sql

The brand migration seeds six brands. The Mr. Cook migration is additive: it retains all 584 restored product rows and adds 91 normalized families, including 88 image-backed public entries (541 total verified WebP gallery/variant images) and three drafts (`Caldo`, `Economix`, `Masterpress`) that remain draft until exact imagery is available. The development target should then contain 675 product rows. Check MRP fields remain empty for these new products. Do not apply either migration to the live source database during the comparison stage.

## Worker configuration and release gate

1. OpenNext 1.20.20 and Wrangler 4.148.0 are pinned in the dependency lockfile; CI builds with those pinned tools and runs Wrangler's dry run.
2. After the user confirms the Neon-to-Cloudflare credential transfer, configure a Hyperdrive binding named `HYPERDRIVE` using an unpooled Neon connection string. Keep IDs and secret values out of source control.
3. Use a request-scoped Drizzle/Postgres client. Run the adapter build and a Wrangler/Workers preview with the real app schema and restored data.
4. Verify public pages, search, product detail, owner login, admin edits, image reads and uploads, backup/restore, cache headers, and 320/360/390/430 px plus tablet/desktop layouts.
5. Verify Cloudflare `billing:read` and current Neon/Cloudflare Free-tier usage before live binding or preview, and measure the 10 ms Worker CPU limit, database query use, Neon storage/egress, and static asset count in a Workers preview. Local OpenNext/Wrangler dry-run checks on 2026-12-15 verified `6,983,516` bytes (`6819.84 KiB`) uncompressed (`1387.39 KiB` gzip) and `3,245` static assets (`< 20,000` limit, `< 25 MiB` per file). Stop if the app needs a paid plan or exceeds the free allowances.
6. Switch traffic only after database fingerprints, media checksums, and functionality tests pass. Keep Netlify data and deployment available for rollback during the agreed observation period.

No Netlify package, migration, configuration, database, blob, or media file should be removed before those checks have passed. This branch is not a deployment, and Cloudflare is not configured by this document.
