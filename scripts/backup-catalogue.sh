#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${SOURCE_DATABASE_URL:-}" ]]; then
  echo "SOURCE_DATABASE_URL must point to the current Netlify PostgreSQL database." >&2
  exit 1
fi
case "${NETLIFY_BLOBS_EXPORT:-}" in
  skip)
    ;;
  export)
    if [[ -z "${NETLIFY_SITE_ID:-}" || -z "${NETLIFY_AUTH_TOKEN:-}" ]]; then
      echo "NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN are required when exporting Netlify Blobs." >&2
      exit 1
    fi
    ;;
  *)
    echo "Set NETLIFY_BLOBS_EXPORT to 'skip' or 'export' explicitly." >&2
    exit 1
    ;;
esac

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
backup_directory="${1:-local-backups/bihari-ji-traders-$timestamp}"
if [[ -e "$backup_directory" ]]; then
  echo "Backup path already exists: $backup_directory" >&2
  exit 1
fi
mkdir -p "$backup_directory"

pg_dump --format=custom --no-owner --no-acl \
  --file="$backup_directory/source.dump" "$SOURCE_DATABASE_URL"
npx tsx scripts/backup-netlify-blobs.ts "$backup_directory/netlify-blobs"

mkdir -p "$backup_directory/site-media"
cp -a public/media "$backup_directory/site-media/public-media"
if [[ -d data/uploads ]]; then
  cp -a data/uploads "$backup_directory/site-media/data-uploads"
fi

psql "$SOURCE_DATABASE_URL" -At -c 'SELECT COUNT(*) FROM products' \
  > "$backup_directory/product-count.txt"
find "$backup_directory" -type f ! -name SHA256SUMS -print0 \
  | sort -z \
  | xargs -0 sha256sum > "$backup_directory/SHA256SUMS"

echo "Backup created at $backup_directory"
cat "$backup_directory/product-count.txt"
