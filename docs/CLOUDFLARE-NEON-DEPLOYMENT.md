# Cloudflare Workers and Neon migration runbook

**Status:** preparation only. No production database, Cloudflare account, billing setting, or deployment was changed. Netlify remains the rollback target until the gates below pass.

## Target and compatibility

The current app is Next.js 16.5 with App Router, server components, route handlers, PostgreSQL, and server-side image uploads. Cloudflare documents its OpenNext adapter as supporting these Next.js features on Workers. Cloudflare recommends vinext for new apps, but vinext is currently beta; OpenNext is the lower-risk adapter to evaluate for this existing app. Use OpenNext 1.20.20 or later for Next.js 16.5 and validate the whole app with a Workers runtime preview before any cutover.

Neon PostgreSQL should connect through Cloudflare Hyperdrive. OpenNext's Drizzle guide requires a request-scoped Postgres client (maxUses: 1) rather than this repository's current module-level Netlify database client. The database adapter must be changed and exercised in the Worker runtime before removing Netlify database code.

Cloudflare Workers Free currently documents 100,000 Worker requests per day, 10 ms CPU per invocation, 128 MiB memory, 50 subrequests per request, 100,000 Hyperdrive database statements per day, a 64 MiB uncompressed Worker script limit, and a 1-second startup limit. Compression does not count toward the script-size limit. Neon Free currently documents 100 projects, 10 branches per project, 100 compute-hours, 1 GB database storage per project, and 5 GB egress. These are provider quotas, not a guarantee that this application will fit them. CI runs Wrangler's non-deploying dry run and checks the bundle and static assets; preview still needs to measure CPU, query use, database size, and egress.

Workers Free allows up to 20,000 static asset files per version, with a maximum individual file size of 25 MiB. Check the generated .open-next/assets count, not the repository file count. The catalog's existing product photos are tracked static assets.

Cloudflare R2 is excluded from this zero-budget plan: enabling it currently uses an R2 subscription checkout and its free allowance is usage-capped. New owner uploads therefore need a verified billing-free storage design. A Neon bytea media table is a candidate, subject to measuring existing uploads and confirming they fit within Neon Free storage. Do not cut over uploads until the data has been exported, restored, and validated.

Provider references:

- [Cloudflare OpenNext adapter](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)
- [OpenNext Drizzle and Hyperdrive guidance](https://opennext.js.org/cloudflare/howtos/db)
- [Cloudflare Neon and Hyperdrive integration](https://developers.cloudflare.com/workers/databases/third-party-integrations/neon/)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Neon plans and quotas](https://neon.com/faqs)
- [Cloudflare R2 pricing and subscription requirements](https://developers.cloudflare.com/r2/pricing/)

## Before migration

1. Check out the development branch and install dependencies.
2. Obtain the existing Netlify database connection string, site ID, and a Netlify personal access token. Keep them in the shell environment or a local ignored environment file; never commit them.
3. Create a new, empty Neon Free project and verify its storage allowance before importing. Do not enable a paid plan or add a billing method.
4. Confirm that the target database is empty. Do not restore over a database containing user data.
5. Keep the existing Netlify deployment and original data untouched while testing.

## Create a recoverable backup

The backup includes a PostgreSQL custom-format dump, every blob in the bihariji-media Netlify Blobs store with a SHA-256 manifest, tracked public/media, and local data/uploads when present. The output path is ignored by Git.

    export SOURCE_DATABASE_URL='(Netlify PostgreSQL connection string)'
    export NETLIFY_SITE_ID='(Netlify project ID)'
    export NETLIFY_AUTH_TOKEN='(Netlify personal access token)'
    bash scripts/backup-catalogue.sh

The script requires pg_dump, psql, Node.js, and npm. Backups are written under local-backups/ by default. Store a copy outside the repository and verify SHA256SUMS before proceeding.

## Test restoration before moving traffic

Restore the dump into a disposable, empty PostgreSQL database first:

    pg_restore --exit-on-error --no-owner --no-acl \
      --dbname="$RESTORE_TEST_DATABASE_URL" \
      local-backups/<backup-folder>/source.dump

Restore the blob backup to a separate Netlify store for a non-destructive rehearsal:

    export NETLIFY_RESTORE_STORE='bihariji-media-restore-test'
    export RESTORE_CONFIRM=YES
    npx tsx scripts/restore-netlify-blobs.ts \
      local-backups/<backup-folder>/netlify-blobs

The restore script verifies each media file's length and hash before writing. It does not delete unrelated keys. Keep the original store untouched until the migration has passed.

## Import and compare Neon

For an empty Neon target, restore the PostgreSQL dump using Neon's direct (unpooled) connection string. Then compare every catalog, settings, owner, session, audit, and import table against the source:

    export SOURCE_DATABASE_URL='(Netlify PostgreSQL connection string)'
    export TARGET_DATABASE_URL='(Neon direct PostgreSQL connection string)'
    npx tsx scripts/compare-databases.ts

The verifier compares row counts and stable SHA-256 fingerprints and expects 584 product rows by default. Set EXPECTED_PRODUCTS only if a verified source backup proves a different count is correct. Do not continue if any table or media hash differs.

After the imported database passes parity, apply the additive brand registry migration to the isolated Neon target before previewing the updated app:

    psql "$TARGET_DATABASE_URL" -v ON_ERROR_STOP=1 -f netlify/database/migrations/20261214010000_brand_registry/migration.sql

This creates six initial brand records and does not alter product rows. Recheck that the target still has 584 product rows. Do not apply this migration to the live source database during the comparison stage.

## Worker configuration and release gate

1. CI currently installs pinned OpenNext 1.20.20 and Wrangler 4.148.0 into temporary tooling without changing the app dependency lockfile. Keep these versions pinned in the eventual deployment workflow or add them to the lockfile before enabling deployments.
2. Configure a Hyperdrive binding to the Neon database using an unpooled Neon connection string. Add only secrets through Cloudflare's secret UI or CLI; keep IDs and secret values out of source control.
3. Use a request-scoped Drizzle/Postgres client. Run the adapter build and a Wrangler/Workers preview with the real app schema and restored data.
4. Verify public pages, search, product detail, owner login, admin edits, image reads and uploads, backup/restore, cache headers, and 320/360/390/430 px plus tablet/desktop layouts.
5. Measure the 10 ms Worker CPU limit, database query use, Neon storage/egress, and static asset count in a Workers preview. CI checks the 64 MiB uncompressed Worker script limit, 20,000 static asset count, and 25 MiB per asset using a non-deploying Wrangler dry run. Stop if the app needs a paid plan or exceeds the free allowances.
6. Switch traffic only after database fingerprints, media checksums, and functionality tests pass. Keep Netlify data and deployment available for rollback during the agreed observation period.

No Netlify package, migration, configuration, database, blob, or media file should be removed before those checks have passed. This branch is not a deployment, and Cloudflare is not configured by this document.
