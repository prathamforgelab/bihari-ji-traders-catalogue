import fs from "node:fs";
import path from "node:path";
import { getStore } from "@netlify/blobs";

const BLOB_STORE_NAME = "bihariji-media";

function shouldUseNetlifyBlobs(): boolean {
  return Boolean(
    process.env.NETLIFY === "true" ||
      process.env.NETLIFY_BLOBS_CONTEXT ||
      (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_AUTH_TOKEN)
  );
}

function getLocalUploadBaseDir(): string {
  return path.resolve(
    /*turbopackIgnore: true*/ process.cwd(),
    process.env.MEDIA_STORAGE_DIR?.trim() || "./data/uploads"
  );
}

export async function saveUploadedMedia(
  storageKey: string,
  buffer: Buffer,
  contentType = "image/webp"
): Promise<void> {
  if (shouldUseNetlifyBlobs()) {
    const store = getStore({ name: BLOB_STORE_NAME, consistency: "strong" });
    await store.set(storageKey, buffer as unknown as ArrayBuffer, {
      metadata: { contentType },
    });
    return;
  }

  const baseDir = getLocalUploadBaseDir();
  const targetPath = path.resolve(/*turbopackIgnore: true*/ baseDir, storageKey);
  if (!targetPath.startsWith(baseDir + path.sep)) {
    throw new Error("Invalid media storage key");
  }
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, buffer);
}

export async function readUploadedMedia(
  storageKey: string
): Promise<{ data: Uint8Array; contentType: string } | null> {
  if (shouldUseNetlifyBlobs()) {
    try {
      const store = getStore({ name: BLOB_STORE_NAME, consistency: "strong" });
      const res = await store.getWithMetadata(storageKey, {
        type: "arrayBuffer",
      });
      if (!res || !res.data) return null;
      const metaType =
        typeof res.metadata?.contentType === "string"
          ? res.metadata.contentType
          : "image/webp";
      return { data: new Uint8Array(res.data), contentType: metaType };
    } catch {
      return null;
    }
  }

  const baseDir = getLocalUploadBaseDir();
  const targetPath = path.resolve(/*turbopackIgnore: true*/ baseDir, storageKey);
  if (!targetPath.startsWith(baseDir + path.sep)) return null;
  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
    return null;
  }

  const ext = path.extname(targetPath).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".avif": "image/avif",
  };

  return {
    data: fs.readFileSync(targetPath),
    contentType: mimeMap[ext] || "application/octet-stream",
  };
}
