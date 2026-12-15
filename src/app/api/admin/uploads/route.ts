import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db, products, productImages } from "@/db";
import {
  assertSameOriginRequest,
  getOwnerSession,
  recordAuditLog,
} from "@/lib/auth";
import { saveUploadedMedia } from "@/lib/media-storage";

const ALLOWED_MIME = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/avif",
]);
const MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_ROLES = ["primary", "alternate", "detail", "packaging", "scale"] as const;
type ImageRole = (typeof IMAGE_ROLES)[number];

export async function POST(request: Request) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BYTES + 64 * 1024) {
    return NextResponse.json(
      { error: "Request exceeds the maximum upload size." },
      { status: 413 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const purpose = String(formData.get("purpose") || "product");
  const productId = String(formData.get("productId") || "");
  const role = String(formData.get("role") || "alternate");
  const sourceUrl = String(formData.get("sourceUrl") || "").trim();
  const rightsBasis = String(formData.get("rightsBasis") || "").trim();
  const exactModelMatch = String(formData.get("exactModelMatch") || "") === "true";

  if (purpose !== "product" && purpose !== "logo") {
    return NextResponse.json({ error: "Unsupported upload purpose." }, { status: 400 });
  }
  if (sourceUrl.length > 2048 || rightsBasis.length > 500) {
    return NextResponse.json({ error: "Image provenance details are too long." }, { status: 400 });
  }
  if (sourceUrl) {
    try {
      const parsedSource = new URL(sourceUrl);
      if (parsedSource.protocol !== "https:" && parsedSource.protocol !== "http:") {
        throw new Error("Unsupported source URL protocol");
      }
    } catch {
      return NextResponse.json({ error: "Enter a valid HTTP or HTTPS image source URL." }, { status: 400 });
    }
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided" }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported format. Use WebP, PNG, JPEG, or AVIF." },
      { status: 400 }
    );
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The image file is empty." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File exceeds 5 MB maximum upload size." },
      { status: 400 }
    );
  }

  if (purpose === "product") {
    if (!productId) {
      return NextResponse.json(
        { error: "productId is required for product image uploads." },
        { status: 400 }
      );
    }
    if (!exactModelMatch) {
      return NextResponse.json(
        {
          error:
            "Exact-model-match confirmation is required before uploading a product image.",
        },
        { status: 400 }
      );
    }
    if (!rightsBasis) {
      return NextResponse.json(
        {
          error:
            "Rights basis / asset authorization note is required for provenance.",
        },
        { status: 400 }
      );
    }
    if (productId.length > 128) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }
  }

  const safeRole: ImageRole | null = IMAGE_ROLES.find((candidate) => candidate === role) ?? null;
  if (purpose === "product" && !safeRole) {
    return NextResponse.json({ error: "Unsupported product image role." }, { status: 400 });
  }

  let product: (typeof products.$inferSelect) | undefined;
  if (purpose === "product") {
    const prodRows = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);
    product = prodRows[0];
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  type SharpFactory = typeof import("sharp");
  let sharpLib: SharpFactory;
  try {
    const imported: unknown = await import("sharp");
    const resolved =
      typeof imported === "function"
        ? (imported as SharpFactory)
        : (imported as { default?: SharpFactory } | null)?.default;
    if (typeof resolved !== "function") {
      throw new Error("Sharp unavailable");
    }
    sharpLib = resolved;
  } catch {
    return NextResponse.json(
      {
        error:
          "Server-side image transcoding is unavailable in this runtime environment.",
      },
      { status: 501 }
    );
  }

  let meta: Awaited<ReturnType<ReturnType<typeof sharpLib>["metadata"]>>;
  let webpBuffer: Buffer;
  let outMeta: Awaited<ReturnType<ReturnType<typeof sharpLib>["metadata"]>>;
  try {
    const optimized = sharpLib(inputBuffer, { limitInputPixels: 40_000_000, failOn: "error" }).rotate();
    meta = await optimized.metadata();
    if (!["jpeg", "png", "webp", "heif"].includes(meta.format || "")) {
      return NextResponse.json({ error: "Only JPEG, PNG, WebP, and AVIF images are supported." }, { status: 400 });
    }
    if (!meta.width || !meta.height || meta.width > 12_000 || meta.height > 12_000) {
      return NextResponse.json({ error: "Image dimensions exceed the supported limit." }, { status: 400 });
    }
    webpBuffer = await optimized
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer();
    outMeta = await sharpLib(webpBuffer).metadata();
  } catch {
    return NextResponse.json({ error: "The uploaded file is not a supported image." }, { status: 400 });
  }
  const subFolder = purpose === "logo" ? "brand" : "products";
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
  const storageKey = `${subFolder}/${fileName}`;
  const publicUrl = `/api/uploads/${storageKey}`;
  const nowIso = new Date().toISOString();

  await saveUploadedMedia(storageKey, webpBuffer, "image/webp");

  if (purpose === "product" && product) {
    const maxOrderRes = await db
      .select({ maxSort: sql<number>`coalesce(max(${productImages.sortOrder}), -1)` })
      .from(productImages)
      .where(eq(productImages.productId, productId));
    const nextSortOrder = Number(maxOrderRes[0]?.maxSort ?? -1) + 1;

    const imageId = crypto.randomUUID();
    await db.insert(productImages).values({
      id: imageId,
      productId,
      url: publicUrl,
      storageKey,
      alt: `${product.displayName} (${product.modelCode}) — ${safeRole} view`,
      role: safeRole ?? "alternate",
      exactModelMatch: true,
      sourceUrl: sourceUrl || null,
      rightsBasis,
      verifiedAt: nowIso,
      sortOrder: nextSortOrder,
      width: outMeta.width ?? meta.width ?? 600,
      height: outMeta.height ?? meta.height ?? 600,
    });

    await recordAuditLog({
      actorEmail: session.email,
      entityType: "product",
      entityId: productId,
      action: "upload_image",
      fieldChanged: "images",
      newValue: `${publicUrl} (${rightsBasis})`,
    });

    revalidatePath(`/product/${product.slug}`);
    revalidatePath("/", "layout");

    return NextResponse.json({
      ok: true,
      image: {
        id: imageId,
        url: publicUrl,
        storageKey,
        role: safeRole ?? "alternate",
        rightsBasis,
        sourceUrl: sourceUrl || null,
        width: outMeta.width ?? 600,
        height: outMeta.height ?? 600,
      },
    });
  }

  await recordAuditLog({
    actorEmail: session.email,
    entityType: "settings",
    entityId: "default",
    action: "upload_logo",
    newValue: publicUrl,
  });

  revalidatePath("/", "layout");

  return NextResponse.json({
    ok: true,
    url: publicUrl,
    storageKey,
    width: outMeta.width ?? 300,
    height: outMeta.height ?? 100,
  });
}
