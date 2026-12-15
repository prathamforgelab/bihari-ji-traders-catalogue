import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

export const REQUIRED_APP_TABLES = [
  "brands",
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

type TableRef = {
  schema: string;
  name: string;
  hasIdColumn: boolean;
};

export function redactDatabaseSecrets(message: string): string {
  return message.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, "postgresql://[REDACTED]");
}

function quoteIdent(ident: string): string {
  return `"${ident.replaceAll('"', '""')}"`;
}

async function listUserTables(client: Client): Promise<TableRef[]> {
  const res = await client.query<{
    table_schema: string;
    table_name: string;
    has_id: boolean;
  }>(
    `SELECT
       t.table_schema,
       t.table_name,
       EXISTS (
         SELECT 1
         FROM information_schema.columns c
         WHERE c.table_schema = t.table_schema
           AND c.table_name = t.table_name
           AND c.column_name = 'id'
       ) AS has_id
     FROM information_schema.tables t
     WHERE t.table_type = 'BASE TABLE'
       AND t.table_schema NOT IN ('pg_catalog', 'information_schema')
     ORDER BY t.table_schema, t.table_name`,
  );

  return res.rows.map((row) => ({
    schema: row.table_schema,
    name: row.table_name,
    hasIdColumn: Boolean(row.has_id),
  }));
}

async function fingerprint(client: Client, table: TableRef) {
  const orderClause = table.hasIdColumn
    ? `ORDER BY row_data.id, to_jsonb(row_data)::text`
    : `ORDER BY to_jsonb(row_data)::text`;
  const qualified = `${quoteIdent(table.schema)}.${quoteIdent(table.name)}`;
  const result = await client.query<{ row_json: string }>(
    `SELECT to_jsonb(row_data)::text AS row_json
     FROM ${qualified} AS row_data
     ${orderClause}`,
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
    const [sourceTables, targetTables] = await Promise.all([
      listUserTables(source),
      listUserTables(target),
    ]);

    const sourceMap = new Map(sourceTables.map((t) => [`${t.schema}.${t.name}`, t]));
    const targetMap = new Map(targetTables.map((t) => [`${t.schema}.${t.name}`, t]));
    const allKeys = Array.from(
      new Set([...sourceMap.keys(), ...targetMap.keys()]),
    ).sort();

    const differences: string[] = [];
    const report: Record<string, { source: unknown; target: unknown }> = {};

    for (const required of REQUIRED_APP_TABLES) {
      const key = `public.${required}`;
      if (!sourceMap.has(key)) differences.push(`missing source table ${key}`);
      if (!targetMap.has(key)) differences.push(`missing target table ${key}`);
    }

    for (const key of allKeys) {
      const sTable = sourceMap.get(key);
      const tTable = targetMap.get(key);
      if (!sTable || !tTable) {
        report[key] = {
          source: sTable ? "present" : "missing",
          target: tTable ? "present" : "missing",
        };
        differences.push(`${key} table presence mismatch`);
        continue;
      }

      const [sourceFingerprint, targetFingerprint] = await Promise.all([
        fingerprint(source, sTable),
        fingerprint(target, tTable),
      ]);
      report[key] = { source: sourceFingerprint, target: targetFingerprint };
      if (
        sourceFingerprint.count !== targetFingerprint.count ||
        sourceFingerprint.sha256 !== targetFingerprint.sha256
      ) {
        differences.push(key);
      }
    }

    const productsSummary = report["public.products"]?.source as
      | { count?: number }
      | undefined;
    const productCount = productsSummary?.count ?? 0;
    if (productCount !== expectedProducts) {
      differences.push(
        `products expected count ${expectedProducts}, found ${productCount}`,
      );
    }

    console.log(JSON.stringify({ report, differences }, null, 2));
    if (differences.length > 0) process.exitCode = 1;
  } finally {
    await Promise.all([source.end(), target.end()]);
  }
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  main().catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : String(error ?? "Unknown error");
    console.error(redactDatabaseSecrets(message));
    process.exitCode = 1;
  });
}
