import { getDatabase } from "@netlify/database";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cache } from "react";
import { Pool } from "pg";
import { drizzle as drizzlePostgres } from "drizzle-orm/node-postgres";
import { drizzle as drizzleNetlify } from "drizzle-orm/netlify-db";
import * as schema from "./schema";

type HyperdriveBinding = { connectionString: string };

declare global {
  interface CloudflareEnv {
    HYPERDRIVE?: HyperdriveBinding;
  }
}

function createNetlifyDb() {
  const fallbackUrl =
    !process.env.NETLIFY_DB_URL && process.env.DATABASE_URL?.trim()
      ? process.env.DATABASE_URL.trim()
      : undefined;
  const client = getDatabase(
    fallbackUrl ? { connectionString: fallbackUrl } : undefined
  );
  return drizzleNetlify({ client, schema });
}

type DbClient = ReturnType<typeof createNetlifyDb>;

const globalForDb = globalThis as unknown as {
  __netlifyDrizzleDb?: DbClient;
};

/**
 * OpenNext exposes Hyperdrive through the current request's Cloudflare context.
 * React cache keeps the Pool scoped to a Server Component request; maxUses makes
 * the underlying PostgreSQL connection request-scoped when it is returned.
 */
const createHyperdriveDb = cache((connectionString: string): DbClient => {
  const client = new Pool({ connectionString, maxUses: 1 });
  return drizzlePostgres({ client, schema }) as unknown as DbClient;
});

function getCloudflareEnv(): CloudflareEnv | undefined {
  try {
    return getCloudflareContext().env;
  } catch (error) {
    // Ordinary Next.js processes and builds have no OpenNext runtime context.
    // The Worker build flag distinguishes those cases from a misconfigured Worker.
    if (
      process.env.CF_WORKERS_BUILD !== "true" ||
      process.env.NEXT_PHASE === "phase-production-build"
    ) {
      return undefined;
    }
    throw error;
  }
}

/**
 * Use Hyperdrive in OpenNext Workers and retain the cached Netlify client in Node
 * runtimes for local development, Netlify Functions, and the production rollback.
 */
export function getDb(): DbClient {
  const cloudflareEnv = getCloudflareEnv();
  if (cloudflareEnv) {
    const hyperdrive = cloudflareEnv.HYPERDRIVE;
    if (!hyperdrive) {
      throw new Error(
        "Cloudflare runtime is missing the HYPERDRIVE database binding."
      );
    }
    return createHyperdriveDb(hyperdrive.connectionString);
  }

  if (!globalForDb.__netlifyDrizzleDb) {
    globalForDb.__netlifyDrizzleDb = createNetlifyDb();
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
