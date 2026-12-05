import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __libsqlClient?: Client;
};

function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim() || "file:./data/catalogue.db";
  if (raw.startsWith("file:")) {
    const filePath = raw.slice("file:".length);
    const resolved = path.isAbsolute(filePath)
      ? filePath
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), filePath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    return `file:${resolved}`;
  }
  return raw;
}

export function getLibsqlClient(): Client {
  if (!globalForDb.__libsqlClient) {
    const url = resolveDatabaseUrl();
    globalForDb.__libsqlClient = createClient({
      url,
      authToken: process.env.DATABASE_AUTH_TOKEN?.trim() || undefined,
    });
    if (url.startsWith("file:")) {
      void globalForDb.__libsqlClient.execute("PRAGMA foreign_keys = ON");
      void globalForDb.__libsqlClient.execute("PRAGMA journal_mode = WAL");
    }
  }
  return globalForDb.__libsqlClient;
}

export const db = drizzle(getLibsqlClient(), { schema });
export * from "./schema";
