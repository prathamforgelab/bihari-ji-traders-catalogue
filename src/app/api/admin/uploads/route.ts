import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import sharp from "sharp";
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

export async function POST(request: Request) {
  const session = await getOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!assertSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const purpose = String(formData.get("purpose") || "product");
  const productId = String(formData.get("productId") || "");
  const role = String(formData.get("role") || "alternate");
  const sourceUrl = String(formData.get("sourceUrl") || "").trim();
  const rightsBasis = String(formData.get("rightsBasis") || "").trim();
  const exactModelMatch = String(formData.get("exactModelMatch") || "") === "true";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided" }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported format. Use WebP, PNG, JPEG, or AVIF." },
      { status: 400 }
    );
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
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const optimized = sharp(inputBuffer).rotate();
  const meta = await optimized.metadata();
  const webpBuffer = await optimized
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
  const outMeta = await sharp(webpBuffer).metadata();

  const subFolder = purpose === "logo" ? "brand" : "products";
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
  const storageKey = `${subFolder}/${fileName}`;
  const publicUrl = `/api/uploads/${storageKey}`;
  const nowIso = new Date().toISOString();

  await saveUploadedMedia(storageKey, webpBuffer, "image/webp");

  if (purpose === "product") {
    const prodRows = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);
    const product = prodRows[0];
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const maxOrderRes = await db
      .select({ maxSort: sql<number>`coalesce(max(${productImages.sortOrder}), -1)` })
      .from(productImages)
      .where(eq(productImages.productId, productId));
    const nextSortOrder = Number(maxOrderRes[0]?.maxSort ?? -1) + 1;

    const imageId = crypto.randomUUID();
    const safeRole = ["primary", "alternate", "detail", "packaging", "scale"].includes(role)
      ? role
      : "alternate";

    await db.insert(productImages).values({
      id: imageId,
      productId,
      url: publicUrl,
      storageKey,
      alt: `${product.displayName} (${product.modelCode}) — ${safeRole} view`,
      role: safeRole,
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
        role: safeRole,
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
