import { createHash } from "node:crypto";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";

type BackupManifest = {
  store: string;
  objects: Array<{
    key: string;
    bytes: number;
    sha256: string;
    metadata: unknown;
  }>;
};

async function main() {
  const backupArg = process.argv[2];
  const targetStoreName = process.env.NETLIFY_RESTORE_STORE?.trim();
  if (!backupArg || !targetStoreName) {
    throw new Error(
      "Usage: NETLIFY_RESTORE_STORE=<store> RESTORE_CONFIRM=YES tsx scripts/restore-netlify-blobs.ts <backup-directory>",
    );
  }
  if (process.env.RESTORE_CONFIRM !== "YES") {
    throw new Error("Set RESTORE_CONFIRM=YES to allow writes to Netlify Blobs.");
  }

  const siteID = process.env.NETLIFY_SITE_ID?.trim();
  const token = process.env.NETLIFY_AUTH_TOKEN?.trim();
  if (!siteID || !token) {
    throw new Error("NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN are required.");
  }

  const backupDirectory = path.resolve(backupArg);
  const manifestPath = path.join(backupDirectory, "manifest.json");
  await access(manifestPath);
  const manifest = JSON.parse(
    await readFile(manifestPath, "utf8"),
  ) as BackupManifest;

  if (!Array.isArray(manifest.objects) || manifest.store !== "bihariji-media") {
    throw new Error("Invalid Bihari Ji Traders media backup manifest.");
  }

  const store = getStore({
    name: targetStoreName,
    siteID,
    token,
    consistency: "strong",
  });

  for (const object of manifest.objects) {
    const filePath = path.resolve(backupDirectory, ...object.key.split("/"));
    if (!filePath.startsWith(backupDirectory + path.sep)) {
      throw new Error(`Unsafe blob key in backup manifest: ${object.key}`);
    }

    const data = await readFile(filePath);
    const sha256 = createHash("sha256").update(data).digest("hex");
    if (data.byteLength !== object.bytes || sha256 !== object.sha256) {
      throw new Error(`Backup integrity check failed: ${object.key}`);
    }

    await store.set(object.key, data as unknown as ArrayBuffer, {
      metadata:
        object.metadata && typeof object.metadata === "object"
          ? (object.metadata as Record<string, string>)
          : undefined,
    });
  }

  console.log(`Restored ${manifest.objects.length} blobs to store ${targetStoreName}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
