import { createHash } from "node:crypto";
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";

type BackupEntry = {
  key: string;
  bytes: number;
  sha256: string;
  metadata: unknown;
};

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const destinationArg = process.argv[2];
  if (!destinationArg) {
    throw new Error("Usage: tsx scripts/backup-netlify-blobs.ts <destination>");
  }

  const exportMode = process.env.NETLIFY_BLOBS_EXPORT?.trim();
  if (exportMode !== "skip" && exportMode !== "export") {
    throw new Error("Set NETLIFY_BLOBS_EXPORT to 'skip' or 'export' explicitly.");
  }

  const destination = path.resolve(destinationArg);
  if (await exists(destination)) {
    throw new Error(`Backup destination already exists: ${destination}`);
  }
  await mkdir(destination, { recursive: true });

  if (exportMode === "skip") {
    const manifest = {
      store: "bihariji-media",
      exportedAt: new Date().toISOString(),
      exportStatus: "skipped",
      reason: "Operator selected skip; the Netlify store was not queried.",
      objectCount: null,
      objects: [],
    };
    await writeFile(
      path.join(destination, "manifest.json"),
      JSON.stringify(manifest, null, 2) + "\n",
    );
    console.log(`Skipped Netlify Blob store query; wrote manifest to ${destination}`);
    return;
  }

  const siteID = process.env.NETLIFY_SITE_ID?.trim();
  const token = process.env.NETLIFY_AUTH_TOKEN?.trim();
  if (!siteID || !token) {
    throw new Error("NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN are required when NETLIFY_BLOBS_EXPORT=export.");
  }

  const store = getStore({
    name: "bihariji-media",
    siteID,
    token,
    consistency: "strong",
  });
  const entries: BackupEntry[] = [];

  for await (const page of store.list({ paginate: true })) {
    for (const blob of page.blobs) {
      const object = await store.getWithMetadata(blob.key, { type: "arrayBuffer" });
      if (!object?.data) {
        throw new Error(`Could not read Netlify blob: ${blob.key}`);
      }

      const filePath = path.resolve(destination, ...blob.key.split("/"));
      if (!filePath.startsWith(destination + path.sep)) {
        throw new Error(`Unsafe blob key returned by Netlify: ${blob.key}`);
      }

      const data = Buffer.from(object.data);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, data);
      entries.push({
        key: blob.key,
        bytes: data.byteLength,
        sha256: createHash("sha256").update(data).digest("hex"),
        metadata: object.metadata ?? null,
      });
    }
  }

  const manifest = {
    store: "bihariji-media",
    exportedAt: new Date().toISOString(),
    exportStatus: "exported",
    objectCount: entries.length,
    objects: entries,
  };
  await writeFile(
    path.join(destination, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );

  console.log(`Exported ${entries.length} blobs to ${destination}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
