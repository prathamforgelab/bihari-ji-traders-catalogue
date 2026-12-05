import { getDatabase } from "@netlify/database";
import { drizzle } from "drizzle-orm/netlify-db";
import * as schema from "./schema";

function createDb() {
  const fallbackUrl =
    !process.env.NETLIFY_DB_URL && process.env.DATABASE_URL?.trim()
      ? process.env.DATABASE_URL.trim()
      : undefined;
  const client = getDatabase(
    fallbackUrl ? { connectionString: fallbackUrl } : undefined
  );
  return drizzle({ client, schema });
}

type DbClient = ReturnType<typeof createDb>;

const globalForDb = globalThis as unknown as {
  __netlifyDrizzleDb?: DbClient;
};

/**
 * Resolve and cache the module-level Drizzle client backed by Netlify Database.
 * Instantiating once per runtime instance avoids connection exhaustion and supports
 * both local `netlify dev` (server pool) and Netlify Functions (serverless Neon HTTP/pool).
 */
export function getDb(): DbClient {
  if (!globalForDb.__netlifyDrizzleDb) {
    globalForDb.__netlifyDrizzleDb = createDb();
  }
  return globalForDb.__netlifyDrizzleDb;
}

export const db: DbClient = new Proxy({} as DbClient, {
  get(_target, prop) {
    const instance = getDb();
    const val = Reflect.get(instance, prop, instance);
    return typeof val === "function" ? val.bind(instance) : val;
  },
});

export function isDatabaseNotReadyError(error: unknown): boolean {
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
  let curr: unknown = error;
  for (let depth = 0; depth < 6 && curr && typeof curr === "object"; depth++) {
    const err = curr as {
      code?: string;
      message?: string;
      name?: string;
      cause?: unknown;
    };
    const msg = String(err.message ?? "");
    if (
      err.code === "42P01" ||
      err.name === "MissingDatabaseConnectionError" ||
      msg.includes("does not exist") ||
      msg.includes("NETLIFY_DB_URL") ||
      msg.includes("has not been configured to use Netlify Database") ||
      (isBuildPhase &&
        (err.code === "ECONNRESET" ||
          err.code === "ETIMEDOUT" ||
          err.code === "ECONNREFUSED" ||
          msg.includes("ECONNRESET") ||
          msg.includes("fetch failed") ||
          msg.includes("Failed query")))
    ) {
      return true;
    }
    curr = err.cause;
  }
  return false;
}

export * from "./schema";
