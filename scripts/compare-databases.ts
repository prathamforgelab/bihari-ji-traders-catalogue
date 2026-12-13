import { createHash } from "node:crypto";
import { Client } from "pg";

const TABLES = [
  "categories",
  "subcategories",
  "products",
  "product_specs",
  "product_images",
  "product_manuals",
  "site_settings",
  "admin_users",
  "admin_sessions",
  "password_reset_tokens",
  "audit_logs",
  "import_runs",
] as const;

async function fingerprint(client: Client, table: (typeof TABLES)[number]) {
  const result = await client.query<{ row_json: string }>(
    `SELECT to_jsonb(row_data)::text AS row_json
     FROM public."${table}" AS row_data
     ORDER BY row_data.id`,
  );
  const hash = createHash("sha256");
  for (const row of result.rows) hash.update(row.row_json + "\n");
  return { count: result.rows.length, sha256: hash.digest("hex") };
}

async function main() {
  const sourceUrl = process.env.SOURCE_DATABASE_URL?.trim();
  const targetUrl = process.env.TARGET_DATABASE_URL?.trim();
  if (!sourceUrl || !targetUrl) {
    throw new Error("SOURCE_DATABASE_URL and TARGET_DATABASE_URL are required.");
  }

  const expectedProducts = Number(process.env.EXPECTED_PRODUCTS || 584);
  const source = new Client({ connectionString: sourceUrl });
  const target = new Client({ connectionString: targetUrl });
  await Promise.all([source.connect(), target.connect()]);

  try {
    const differences: string[] = [];
    const report: Record<string, { source: unknown; target: unknown }> = {};

    for (const table of TABLES) {
      const [sourceFingerprint, targetFingerprint] = await Promise.all([
        fingerprint(source, table),
        fingerprint(target, table),
      ]);
      report[table] = { source: sourceFingerprint, target: targetFingerprint };
      if (
        sourceFingerprint.count !== targetFingerprint.count ||
        sourceFingerprint.sha256 !== targetFingerprint.sha256
      ) {
        differences.push(table);
      }
    }

    const productCount = (report.products.source as { count: number }).count;
    if (productCount !== expectedProducts) {
      differences.push(`products expected count ${expectedProducts}, found ${productCount}`);
    }

    console.log(JSON.stringify({ report, differences }, null, 2));
    if (differences.length > 0) process.exitCode = 1;
  } finally {
    await Promise.all([source.end(), target.end()]);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
